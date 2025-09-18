import { Injectable, signal, computed } from '@angular/core';
import { inject } from '@angular/core';
import { LoanRecord, NewLoanForm, LendingReport } from '../models/lending.model';
import { BooksService } from '../../books/services/books.service';
import { MembersService } from '../../members/services/members.service';

@Injectable({
  providedIn: 'root'
})
export class LendingService {
  private booksService = inject(BooksService);
  private membersService = inject(MembersService);

  private loans = signal<LoanRecord[]>([
    {
      id: 1,
      memberId: 1,
      memberName: 'John Doe',
      bookId: 2,
      bookTitle: 'To Kill a Mockingbird',
      borrowDate: new Date('2024-01-15'),
      dueDate: new Date('2024-02-15'),
      status: 'active',
      renewalCount: 0,
      notes: 'First time borrower'
    },
    {
      id: 2,
      memberId: 2,
      memberName: 'Jane Smith',
      bookId: 1,
      bookTitle: 'The Great Gatsby',
      borrowDate: new Date('2023-12-10'),
      dueDate: new Date('2024-01-10'),
      returnDate: new Date('2024-01-08'),
      status: 'returned',
      renewalCount: 1
    },
    {
      id: 3,
      memberId: 1,
      memberName: 'John Doe',
      bookId: 3,
      bookTitle: '1984',
      borrowDate: new Date('2023-11-20'),
      dueDate: new Date('2023-12-20'),
      returnDate: new Date('2023-12-18'),
      status: 'returned',
      renewalCount: 0
    }
  ]);

  private nextId = signal(4);

  allLoans = this.loans.asReadonly();

  activeLoans = computed(() =>
    this.loans().filter(loan => loan.status === 'active')
  );

  overdueLoans = computed(() => {
    const today = new Date();
    return this.loans().filter(loan =>
      loan.status === 'active' && loan.dueDate < today
    );
  });

  getLoans(): LoanRecord[] {
    return this.loans();
  }

  getLoanById(id: number): LoanRecord | undefined {
    return this.loans().find(loan => loan.id === id);
  }

  createLoan(loanForm: NewLoanForm): LoanRecord | null {
    const member = this.membersService.getMemberById(loanForm.memberId);
    const book = this.booksService.getBookById(loanForm.bookId);

    if (!member || !book || !book.available) {
      return null;
    }

    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 2 weeks loan period

    const newLoan: LoanRecord = {
      id: this.nextId(),
      memberId: loanForm.memberId,
      memberName: `${member.firstName} ${member.lastName}`,
      bookId: loanForm.bookId,
      bookTitle: book.title,
      borrowDate,
      dueDate,
      status: 'active',
      renewalCount: 0,
      notes: loanForm.notes
    };

    this.loans.update(loans => [...loans, newLoan]);
    this.nextId.update(id => id + 1);

    // Mark book as unavailable
    this.booksService.toggleAvailability(loanForm.bookId);

    // Add to member's borrowing history
    this.membersService.addBorrowingRecord(
      loanForm.memberId,
      loanForm.bookId,
      book.title
    );

    return newLoan;
  }

  returnBook(loanId: number): boolean {
    const loanIndex = this.loans().findIndex(loan => loan.id === loanId);
    if (loanIndex === -1) return false;

    const loan = this.loans()[loanIndex];

    this.loans.update(loans =>
      loans.map(l =>
        l.id === loanId
          ? { ...l, returnDate: new Date(), status: 'returned' as const }
          : l
      )
    );

    // Mark book as available
    this.booksService.toggleAvailability(loan.bookId);

    return true;
  }

  renewLoan(loanId: number): boolean {
    const loanIndex = this.loans().findIndex(loan => loan.id === loanId);
    if (loanIndex === -1) return false;

    const loan = this.loans()[loanIndex];
    if (loan.renewalCount >= 2) return false; // Max 2 renewals

    const newDueDate = new Date(loan.dueDate);
    newDueDate.setDate(newDueDate.getDate() + 14); // Extend by 2 weeks

    this.loans.update(loans =>
      loans.map(l =>
        l.id === loanId
          ? { ...l, dueDate: newDueDate, renewalCount: l.renewalCount + 1 }
          : l
      )
    );

    return true;
  }

  generateReport(): LendingReport {
    const loans = this.loans();
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    // Count books by title for popularity
    const bookCounts = new Map<string, number>();
    loans.forEach(loan => {
      const count = bookCounts.get(loan.bookTitle) || 0;
      bookCounts.set(loan.bookTitle, count + 1);
    });

    const popularBooks = Array.from(bookCounts.entries())
      .map(([bookTitle, borrowCount]) => ({ bookTitle, borrowCount }))
      .sort((a, b) => b.borrowCount - a.borrowCount)
      .slice(0, 5);

    // Count active loans by member
    const memberLoans = new Map<string, number>();
    loans
      .filter(loan => loan.status === 'active')
      .forEach(loan => {
        const count = memberLoans.get(loan.memberName) || 0;
        memberLoans.set(loan.memberName, count + 1);
      });

    const activeMembers = Array.from(memberLoans.entries())
      .map(([memberName, activeLoans]) => ({ memberName, activeLoans }))
      .sort((a, b) => b.activeLoans - a.activeLoans)
      .slice(0, 10);

    return {
      totalActiveLoans: loans.filter(loan => loan.status === 'active').length,
      totalOverdueLoans: loans.filter(loan =>
        loan.status === 'active' && loan.dueDate < today
      ).length,
      totalReturnedToday: loans.filter(loan =>
        loan.returnDate &&
        loan.returnDate >= todayStart &&
        loan.returnDate < todayEnd
      ).length,
      totalBorrowedToday: loans.filter(loan =>
        loan.borrowDate >= todayStart &&
        loan.borrowDate < todayEnd
      ).length,
      popularBooks,
      activeMembers
    };
  }

  updateLoanStatus(): void {
    const today = new Date();
    this.loans.update(loans =>
      loans.map(loan => {
        if (loan.status === 'active' && loan.dueDate < today) {
          return { ...loan, status: 'overdue' as const };
        }
        return loan;
      })
    );
  }
}
export interface LoanRecord {
  id: number;
  memberId: number;
  memberName: string;
  bookId: number;
  bookTitle: string;
  borrowDate: Date;
  dueDate: Date;
  returnDate?: Date;
  status: 'active' | 'returned' | 'overdue';
  renewalCount: number;
  notes?: string;
}

export interface NewLoanForm {
  memberId: number;
  bookId: number;
  notes?: string;
}

export interface LendingReport {
  totalActiveLoans: number;
  totalOverdueLoans: number;
  totalReturnedToday: number;
  totalBorrowedToday: number;
  popularBooks: { bookTitle: string; borrowCount: number }[];
  activeMembers: { memberName: string; activeLoans: number }[];
}
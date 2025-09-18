import { Injectable, signal } from '@angular/core';
import { Member, MemberForm, BorrowingHistory } from '../models/member.model';

@Injectable({
  providedIn: 'root'
})
export class MembersService {
  private members = signal<Member[]>([
    {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@email.com',
      phone: '555-0123',
      joinDate: new Date('2023-01-15'),
      active: true,
      address: '123 Main St, City, State 12345'
    },
    {
      id: 2,
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@email.com',
      phone: '555-0456',
      joinDate: new Date('2023-03-22'),
      active: true,
      address: '456 Oak Ave, City, State 12345'
    },
    {
      id: 3,
      firstName: 'Bob',
      lastName: 'Johnson',
      email: 'bob.johnson@email.com',
      phone: '555-0789',
      joinDate: new Date('2022-11-10'),
      active: false,
      address: '789 Pine Rd, City, State 12345'
    }
  ]);

  private borrowingHistory = signal<BorrowingHistory[]>([
    {
      id: 1,
      memberId: 1,
      bookId: 2,
      bookTitle: 'To Kill a Mockingbird',
      borrowDate: new Date('2024-01-15'),
      dueDate: new Date('2024-02-15'),
      status: 'borrowed'
    },
    {
      id: 2,
      memberId: 2,
      bookId: 1,
      bookTitle: 'The Great Gatsby',
      borrowDate: new Date('2023-12-10'),
      dueDate: new Date('2024-01-10'),
      returnDate: new Date('2024-01-08'),
      status: 'returned'
    },
    {
      id: 3,
      memberId: 1,
      bookId: 3,
      bookTitle: '1984',
      borrowDate: new Date('2023-11-20'),
      dueDate: new Date('2023-12-20'),
      returnDate: new Date('2023-12-18'),
      status: 'returned'
    }
  ]);

  private nextId = signal(4);
  private nextHistoryId = signal(4);

  allMembers = this.members.asReadonly();
  allBorrowingHistory = this.borrowingHistory.asReadonly();

  getMembers(): Member[] {
    return this.members();
  }

  getMemberById(id: number): Member | undefined {
    return this.members().find(member => member.id === id);
  }

  addMember(memberForm: MemberForm): Member {
    const newMember: Member = {
      id: this.nextId(),
      firstName: memberForm.firstName,
      lastName: memberForm.lastName,
      email: memberForm.email,
      phone: memberForm.phone,
      joinDate: new Date(memberForm.joinDate),
      active: true,
      address: memberForm.address
    };

    this.members.update(members => [...members, newMember]);
    this.nextId.update(id => id + 1);
    return newMember;
  }

  updateMember(id: number, memberForm: MemberForm): Member | null {
    const memberIndex = this.members().findIndex(member => member.id === id);
    if (memberIndex === -1) return null;

    const updatedMember: Member = {
      id,
      firstName: memberForm.firstName,
      lastName: memberForm.lastName,
      email: memberForm.email,
      phone: memberForm.phone,
      joinDate: new Date(memberForm.joinDate),
      active: this.members()[memberIndex].active,
      address: memberForm.address
    };

    this.members.update(members =>
      members.map(member => member.id === id ? updatedMember : member)
    );

    return updatedMember;
  }

  deleteMember(id: number): boolean {
    const initialLength = this.members().length;
    this.members.update(members => members.filter(member => member.id !== id));
    return this.members().length < initialLength;
  }

  toggleMemberStatus(id: number): boolean {
    const member = this.getMemberById(id);
    if (!member) return false;

    this.members.update(members =>
      members.map(m => m.id === id ? { ...m, active: !m.active } : m)
    );
    return true;
  }

  getMemberBorrowingHistory(memberId: number): BorrowingHistory[] {
    return this.borrowingHistory().filter(history => history.memberId === memberId);
  }

  addBorrowingRecord(memberId: number, bookId: number, bookTitle: string): BorrowingHistory {
    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 2 weeks loan period

    const newRecord: BorrowingHistory = {
      id: this.nextHistoryId(),
      memberId,
      bookId,
      bookTitle,
      borrowDate,
      dueDate,
      status: 'borrowed'
    };

    this.borrowingHistory.update(history => [...history, newRecord]);
    this.nextHistoryId.update(id => id + 1);
    return newRecord;
  }

  returnBook(historyId: number): boolean {
    const recordIndex = this.borrowingHistory().findIndex(record => record.id === historyId);
    if (recordIndex === -1) return false;

    this.borrowingHistory.update(history =>
      history.map(record =>
        record.id === historyId
          ? { ...record, returnDate: new Date(), status: 'returned' as const }
          : record
      )
    );

    return true;
  }
}
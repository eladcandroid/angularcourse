export interface Member {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinDate: Date;
  active: boolean;
  address?: string;
}

export interface MemberForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  joinDate: string;
  address?: string;
}

export interface BorrowingHistory {
  id: number;
  memberId: number;
  bookId: number;
  bookTitle: string;
  borrowDate: Date;
  dueDate: Date;
  returnDate?: Date;
  status: 'borrowed' | 'returned' | 'overdue';
}
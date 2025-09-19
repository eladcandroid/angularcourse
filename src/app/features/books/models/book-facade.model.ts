export interface BookFilters {
  genre?: string;
  author?: string;
  year?: number;
  available?: boolean;
  rating?: number;
}

export interface BookDetails extends Book {
  reviews: Review[];
  rating: number;
  totalReviews: number;
  relatedBooks: Book[];
  availability: AvailabilityStatus;
}

export interface Review {
  id: number;
  memberId: number;
  memberName: string;
  rating: number;
  comment: string;
  date: Date;
}

export interface AvailabilityStatus {
  available: boolean;
  totalCopies: number;
  availableCopies: number;
  reservedCopies: number;
  nextAvailableDate?: Date;
}

export interface Reservation {
  id: number;
  bookId: number;
  memberId: number;
  reservationDate: Date;
  expiryDate: Date;
  status: 'active' | 'expired' | 'fulfilled';
}

export interface WaitlistEntry {
  id: number;
  bookId: number;
  memberId: number;
  position: number;
  requestDate: Date;
  estimatedAvailableDate?: Date;
}

import { Book } from './book.model';
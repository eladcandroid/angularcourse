import { Injectable, signal, computed } from '@angular/core';
import { Observable, of, forkJoin, map, switchMap } from 'rxjs';
import { inject } from '@angular/core';
import { BooksService } from '../services/books.service';
import { InventoryService } from '../services/additional/inventory.service';
import { ReservationService } from '../services/additional/reservation.service';
import { MembersService } from '../../members/services/members.service';
import { Book } from '../models/book.model';
import {
  BookFilters,
  BookDetails,
  AvailabilityStatus,
  Reservation,
  WaitlistEntry,
  Review
} from '../models/book-facade.model';

@Injectable({
  providedIn: 'root'
})
export class BookFacadeService {
  private booksService = inject(BooksService);
  private inventoryService = inject(InventoryService);
  private reservationService = inject(ReservationService);
  private membersService = inject(MembersService);

  private bookCache = signal<Map<number, BookDetails>>(new Map());
  private readingHistory = signal<Map<number, number[]>>(new Map()); // memberId -> bookIds[]

  // Sample reviews data
  private reviews = signal<Map<number, Review[]>>(new Map([
    [1, [
      {
        id: 1,
        memberId: 1,
        memberName: 'John Doe',
        rating: 5,
        comment: 'A timeless classic that captures the essence of the American Dream.',
        date: new Date('2024-01-10')
      },
      {
        id: 2,
        memberId: 2,
        memberName: 'Jane Smith',
        rating: 4,
        comment: 'Beautiful prose and compelling characters.',
        date: new Date('2024-01-08')
      }
    ]],
    [2, [
      {
        id: 3,
        memberId: 3,
        memberName: 'Bob Johnson',
        rating: 5,
        comment: 'Powerful and thought-provoking story about justice and morality.',
        date: new Date('2024-01-05')
      }
    ]]
  ]));

  searchBooks(query: string, filters?: BookFilters): Observable<Book[]> {
    return of(this.booksService.getBooks()).pipe(
      map(books => {
        let filteredBooks = books;

        // Apply text search
        if (query) {
          const searchLower = query.toLowerCase();
          filteredBooks = filteredBooks.filter(book =>
            book.title.toLowerCase().includes(searchLower) ||
            book.author.toLowerCase().includes(searchLower) ||
            book.description?.toLowerCase().includes(searchLower)
          );
        }

        // Apply filters
        if (filters) {
          if (filters.genre) {
            filteredBooks = filteredBooks.filter(book =>
              book.genre.toLowerCase() === filters.genre!.toLowerCase()
            );
          }
          if (filters.author) {
            filteredBooks = filteredBooks.filter(book =>
              book.author.toLowerCase().includes(filters.author!.toLowerCase())
            );
          }
          if (filters.year) {
            filteredBooks = filteredBooks.filter(book =>
              book.publishedDate.getFullYear() === filters.year
            );
          }
          if (filters.available !== undefined) {
            filteredBooks = filteredBooks.filter(book => {
              const availability = this.inventoryService.checkAvailability(book.id);
              return availability.available === filters.available;
            });
          }
        }

        return filteredBooks;
      })
    );
  }

  getBookDetails(bookId: number): Observable<BookDetails> {
    // Check cache first
    const cached = this.bookCache().get(bookId);
    if (cached) {
      return of(cached);
    }

    const book = this.booksService.getBookById(bookId);
    if (!book) {
      throw new Error(`Book with ID ${bookId} not found`);
    }

    const reviews = this.reviews().get(bookId) || [];
    const rating = reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

    const availability = this.inventoryService.checkAvailability(bookId);
    const relatedBooks = this.getRelatedBooks(book);

    const bookDetails: BookDetails = {
      ...book,
      reviews,
      rating: Math.round(rating * 10) / 10,
      totalReviews: reviews.length,
      relatedBooks,
      availability
    };

    // Cache the result
    this.bookCache.update(cache => {
      const newCache = new Map(cache);
      newCache.set(bookId, bookDetails);
      return newCache;
    });

    return of(bookDetails);
  }

  reserveBook(bookId: number, memberId: number): Observable<Reservation> {
    const availability = this.inventoryService.checkAvailability(bookId);

    if (!availability.available) {
      throw new Error('Book is not available for reservation');
    }

    return this.reservationService.reserveBook(bookId, memberId).pipe(
      switchMap(reservation => {
        // Update inventory
        this.inventoryService.reserveCopy(bookId);

        // Clear cache for this book
        this.clearBookCache(bookId);

        return of(reservation);
      })
    );
  }

  checkAvailability(bookId: number): Observable<AvailabilityStatus> {
    const availability = this.inventoryService.checkAvailability(bookId);
    return of(availability);
  }

  getRecommendations(memberId: number): Observable<Book[]> {
    const history = this.readingHistory().get(memberId) || [];

    if (history.length === 0) {
      // Return popular books if no history
      return this.getPopularBooks();
    }

    // Get genres from reading history
    const readBooks = history.map(id => this.booksService.getBookById(id)).filter(Boolean);
    const preferredGenres = [...new Set(readBooks.map(book => book!.genre))];

    // Find books in preferred genres that user hasn't read
    const allBooks = this.booksService.getBooks();
    const recommendations = allBooks.filter(book =>
      preferredGenres.includes(book.genre) && !history.includes(book.id)
    ).slice(0, 5);

    return of(recommendations);
  }

  addToWaitlist(bookId: number, memberId: number): Observable<WaitlistEntry> {
    return this.reservationService.addToWaitlist(bookId, memberId);
  }

  // Additional helper methods

  addBookReview(bookId: number, memberId: number, rating: number, comment: string): Observable<Review> {
    const member = this.membersService.getMemberById(memberId);
    if (!member) {
      throw new Error('Member not found');
    }

    const review: Review = {
      id: Date.now(), // Simple ID generation
      memberId,
      memberName: `${member.firstName} ${member.lastName}`,
      rating,
      comment,
      date: new Date()
    };

    this.reviews.update(reviewsMap => {
      const newMap = new Map(reviewsMap);
      const bookReviews = newMap.get(bookId) || [];
      newMap.set(bookId, [...bookReviews, review]);
      return newMap;
    });

    // Clear cache for this book
    this.clearBookCache(bookId);

    return of(review);
  }

  addToReadingHistory(memberId: number, bookId: number): void {
    this.readingHistory.update(history => {
      const newHistory = new Map(history);
      const memberHistory = newHistory.get(memberId) || [];
      if (!memberHistory.includes(bookId)) {
        newHistory.set(memberId, [...memberHistory, bookId]);
      }
      return newHistory;
    });
  }

  clearBookCache(bookId?: number): void {
    if (bookId) {
      this.bookCache.update(cache => {
        const newCache = new Map(cache);
        newCache.delete(bookId);
        return newCache;
      });
    } else {
      this.bookCache.set(new Map());
    }
  }

  private getRelatedBooks(book: Book): Book[] {
    const allBooks = this.booksService.getBooks();
    return allBooks
      .filter(b => b.id !== book.id && (b.genre === book.genre || b.author === book.author))
      .slice(0, 3);
  }

  private getPopularBooks(): Observable<Book[]> {
    // Return books with most reviews as popular books
    const reviewCounts = new Map<number, number>();
    this.reviews().forEach((reviews, bookId) => {
      reviewCounts.set(bookId, reviews.length);
    });

    const allBooks = this.booksService.getBooks();
    const popularBooks = allBooks
      .sort((a, b) => (reviewCounts.get(b.id) || 0) - (reviewCounts.get(a.id) || 0))
      .slice(0, 5);

    return of(popularBooks);
  }
}
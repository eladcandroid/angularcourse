import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Reservation, WaitlistEntry } from '../../models/book-facade.model';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private reservations = signal<Reservation[]>([
    {
      id: 1,
      bookId: 2,
      memberId: 1,
      reservationDate: new Date('2024-01-15'),
      expiryDate: new Date('2024-02-15'),
      status: 'active'
    }
  ]);

  private waitlist = signal<WaitlistEntry[]>([
    {
      id: 1,
      bookId: 2,
      memberId: 3,
      position: 1,
      requestDate: new Date('2024-01-20'),
      estimatedAvailableDate: new Date('2024-02-01')
    }
  ]);

  private nextReservationId = signal(2);
  private nextWaitlistId = signal(2);

  reserveBook(bookId: number, memberId: number): Observable<Reservation> {
    const reservation: Reservation = {
      id: this.nextReservationId(),
      bookId,
      memberId,
      reservationDate: new Date(),
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      status: 'active'
    };

    this.reservations.update(reservations => [...reservations, reservation]);
    this.nextReservationId.update(id => id + 1);

    return of(reservation);
  }

  addToWaitlist(bookId: number, memberId: number): Observable<WaitlistEntry> {
    const currentWaitlist = this.waitlist().filter(entry => entry.bookId === bookId);
    const position = currentWaitlist.length + 1;

    const waitlistEntry: WaitlistEntry = {
      id: this.nextWaitlistId(),
      bookId,
      memberId,
      position,
      requestDate: new Date(),
      estimatedAvailableDate: new Date(Date.now() + position * 14 * 24 * 60 * 60 * 1000) // 2 weeks per position
    };

    this.waitlist.update(waitlist => [...waitlist, waitlistEntry]);
    this.nextWaitlistId.update(id => id + 1);

    return of(waitlistEntry);
  }

  getReservations(memberId?: number): Observable<Reservation[]> {
    let reservations = this.reservations();
    if (memberId) {
      reservations = reservations.filter(r => r.memberId === memberId);
    }
    return of(reservations);
  }

  getWaitlistPosition(bookId: number, memberId: number): Observable<WaitlistEntry | null> {
    const entry = this.waitlist().find(w => w.bookId === bookId && w.memberId === memberId);
    return of(entry || null);
  }

  cancelReservation(reservationId: number): Observable<boolean> {
    this.reservations.update(reservations =>
      reservations.filter(r => r.id !== reservationId)
    );
    return of(true);
  }

  fulfillReservation(reservationId: number): Observable<boolean> {
    this.reservations.update(reservations =>
      reservations.map(r =>
        r.id === reservationId ? { ...r, status: 'fulfilled' as const } : r
      )
    );
    return of(true);
  }
}
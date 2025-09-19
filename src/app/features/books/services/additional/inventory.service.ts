import { Injectable, signal } from '@angular/core';
import { AvailabilityStatus } from '../../models/book-facade.model';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private inventory = signal<Map<number, AvailabilityStatus>>(new Map([
    [1, { available: true, totalCopies: 3, availableCopies: 1, reservedCopies: 2 }],
    [2, { available: false, totalCopies: 2, availableCopies: 0, reservedCopies: 2, nextAvailableDate: new Date('2024-02-01') }],
    [3, { available: true, totalCopies: 4, availableCopies: 3, reservedCopies: 1 }]
  ]));

  checkAvailability(bookId: number): AvailabilityStatus {
    return this.inventory().get(bookId) || {
      available: false,
      totalCopies: 0,
      availableCopies: 0,
      reservedCopies: 0
    };
  }

  updateAvailability(bookId: number, status: AvailabilityStatus): void {
    this.inventory.update(inv => {
      const newMap = new Map(inv);
      newMap.set(bookId, status);
      return newMap;
    });
  }

  reserveCopy(bookId: number): boolean {
    const status = this.checkAvailability(bookId);
    if (status.availableCopies > 0) {
      this.updateAvailability(bookId, {
        ...status,
        availableCopies: status.availableCopies - 1,
        reservedCopies: status.reservedCopies + 1,
        available: status.availableCopies - 1 > 0
      });
      return true;
    }
    return false;
  }

  returnCopy(bookId: number): void {
    const status = this.checkAvailability(bookId);
    this.updateAvailability(bookId, {
      ...status,
      availableCopies: status.availableCopies + 1,
      reservedCopies: Math.max(0, status.reservedCopies - 1),
      available: true
    });
  }
}
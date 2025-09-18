import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { LendingService } from '../services/lending.service';
import { BooksService } from '../../books/services/books.service';
import { MembersService } from '../../members/services/members.service';
import { NewLoanForm } from '../models/lending.model';

@Component({
  selector: 'app-new-loan',
  template: `
    <div class="new-loan-container">
      <div class="header">
        <button (click)="goBack()" class="btn btn-secondary">← Back to Lending</button>
        <h2>Create New Loan</h2>
      </div>

      <form [formGroup]="loanForm" (ngSubmit)="onSubmit()" class="loan-form">
        <div class="form-section">
          <h3>Select Member</h3>
          <div class="form-group">
            <label for="memberId">Member *</label>
            <select
              id="memberId"
              formControlName="memberId"
              class="form-control"
              [class.error]="isFieldInvalid('memberId')"
            >
              <option value="">Select a member</option>
              @for (member of activeMembers(); track member.id) {
                <option [value]="member.id">
                  {{ member.firstName }} {{ member.lastName }} ({{ member.email }})
                </option>
              }
            </select>
            @if (isFieldInvalid('memberId')) {
              <div class="error-message">Please select a member</div>
            }
          </div>
        </div>

        <div class="form-section">
          <h3>Select Book</h3>
          <div class="form-group">
            <label for="bookId">Available Book *</label>
            <select
              id="bookId"
              formControlName="bookId"
              class="form-control"
              [class.error]="isFieldInvalid('bookId')"
            >
              <option value="">Select a book</option>
              @for (book of availableBooks(); track book.id) {
                <option [value]="book.id">
                  {{ book.title }} by {{ book.author }} ({{ book.genre }})
                </option>
              }
            </select>
            @if (isFieldInvalid('bookId')) {
              <div class="error-message">Please select an available book</div>
            }
            @if (availableBooks().length === 0) {
              <div class="info-message">No books are currently available for lending</div>
            }
          </div>
        </div>

        <div class="form-section">
          <h3>Loan Details</h3>
          <div class="form-group">
            <label for="notes">Notes (Optional)</label>
            <textarea
              id="notes"
              formControlName="notes"
              class="form-control"
              rows="3"
              placeholder="Any special notes about this loan..."
            ></textarea>
          </div>

          @if (selectedMember() && selectedBook()) {
            <div class="loan-summary">
              <h4>Loan Summary</h4>
              <div class="summary-details">
                <p><strong>Member:</strong> {{ selectedMember()?.firstName }} {{ selectedMember()?.lastName }}</p>
                <p><strong>Book:</strong> {{ selectedBook()?.title }}</p>
                <p><strong>Borrow Date:</strong> {{ today | date:'shortDate' }}</p>
                <p><strong>Due Date:</strong> {{ dueDate | date:'shortDate' }}</p>
                <p><strong>Loan Period:</strong> 14 days</p>
              </div>
            </div>
          }
        </div>

        <div class="form-actions">
          <button
            type="submit"
            class="btn btn-primary"
            [disabled]="loanForm.invalid || isSubmitting() || availableBooks().length === 0"
          >
            @if (isSubmitting()) {
              Creating Loan...
            } @else {
              Create Loan
            }
          </button>
          <button type="button" class="btn btn-secondary" (click)="goBack()">
            Cancel
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .new-loan-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }

    .header {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 30px;
    }

    .header h2 {
      margin: 0;
      color: #333;
    }

    .loan-form {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .form-section {
      padding: 30px;
      border-bottom: 1px solid #eee;
    }

    .form-section:last-of-type {
      border-bottom: none;
    }

    .form-section h3 {
      margin: 0 0 20px 0;
      color: #333;
      padding-bottom: 10px;
      border-bottom: 2px solid #007bff;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
      color: #333;
    }

    .form-control {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 16px;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
    }

    .form-control.error {
      border-color: #dc3545;
    }

    .error-message {
      color: #dc3545;
      font-size: 14px;
      margin-top: 5px;
    }

    .info-message {
      color: #856404;
      background: #fff3cd;
      padding: 10px;
      border-radius: 4px;
      margin-top: 5px;
      font-size: 14px;
    }

    textarea.form-control {
      resize: vertical;
      min-height: 80px;
    }

    .loan-summary {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #dee2e6;
      margin-top: 20px;
    }

    .loan-summary h4 {
      margin: 0 0 15px 0;
      color: #333;
    }

    .summary-details p {
      margin: 8px 0;
      font-size: 14px;
    }

    .form-actions {
      padding: 30px;
      background: #f8f9fa;
      display: flex;
      gap: 15px;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      transition: background-color 0.2s;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-primary {
      background: #007bff;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #0056b3;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background: #545b62;
    }
  `],
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NewLoanComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private lendingService = inject(LendingService);
  private booksService = inject(BooksService);
  private membersService = inject(MembersService);

  protected isSubmitting = signal<boolean>(false);

  today = new Date();
  dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days from now

  loanForm: FormGroup = this.fb.group({
    memberId: ['', Validators.required],
    bookId: ['', Validators.required],
    notes: ['']
  });

  activeMembers = computed(() =>
    this.membersService.allMembers().filter(member => member.active)
  );

  availableBooks = computed(() =>
    this.booksService.allBooks().filter(book => book.available)
  );

  selectedMember = computed(() => {
    const memberId = this.loanForm.get('memberId')?.value;
    return memberId ? this.membersService.getMemberById(parseInt(memberId)) : null;
  });

  selectedBook = computed(() => {
    const bookId = this.loanForm.get('bookId')?.value;
    return bookId ? this.booksService.getBookById(parseInt(bookId)) : null;
  });

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loanForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.loanForm.valid) {
      this.isSubmitting.set(true);

      const formValue: NewLoanForm = {
        memberId: parseInt(this.loanForm.value.memberId),
        bookId: parseInt(this.loanForm.value.bookId),
        notes: this.loanForm.value.notes || undefined
      };

      setTimeout(() => {
        try {
          const loan = this.lendingService.createLoan(formValue);
          if (loan) {
            this.router.navigate(['/lending']);
          } else {
            alert('Failed to create loan. Please check if the book is available and member is active.');
          }
        } catch (error) {
          console.error('Error creating loan:', error);
          alert('An error occurred while creating the loan.');
        } finally {
          this.isSubmitting.set(false);
        }
      }, 500);
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loanForm.controls).forEach(key => {
      const control = this.loanForm.get(key);
      control?.markAsTouched();
    });
  }

  goBack(): void {
    this.router.navigate(['/lending']);
  }
}
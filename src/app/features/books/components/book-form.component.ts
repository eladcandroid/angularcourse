import { Component, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { BooksService } from '../services/books.service';
import { BookForm } from '../models/book.model';

@Component({
  selector: 'app-book-form',
  template: `
    <div class="book-form-container">
      <h2>{{ isEditMode() ? 'Edit Book' : 'Add New Book' }}</h2>

      <form [formGroup]="bookForm" (ngSubmit)="onSubmit()" class="book-form">
        <div class="form-group">
          <label for="title">Title *</label>
          <input
            id="title"
            type="text"
            formControlName="title"
            class="form-control"
            [class.error]="isFieldInvalid('title')"
          />
          @if (isFieldInvalid('title')) {
            <div class="error-message">Title is required</div>
          }
        </div>

        <div class="form-group">
          <label for="author">Author *</label>
          <input
            id="author"
            type="text"
            formControlName="author"
            class="form-control"
            [class.error]="isFieldInvalid('author')"
          />
          @if (isFieldInvalid('author')) {
            <div class="error-message">Author is required</div>
          }
        </div>

        <div class="form-group">
          <label for="isbn">ISBN *</label>
          <input
            id="isbn"
            type="text"
            formControlName="isbn"
            class="form-control"
            [class.error]="isFieldInvalid('isbn')"
          />
          @if (isFieldInvalid('isbn')) {
            <div class="error-message">ISBN is required</div>
          }
        </div>

        <div class="form-group">
          <label for="publishedDate">Published Date *</label>
          <input
            id="publishedDate"
            type="date"
            formControlName="publishedDate"
            class="form-control"
            [class.error]="isFieldInvalid('publishedDate')"
          />
          @if (isFieldInvalid('publishedDate')) {
            <div class="error-message">Published date is required</div>
          }
        </div>

        <div class="form-group">
          <label for="genre">Genre *</label>
          <select
            id="genre"
            formControlName="genre"
            class="form-control"
            [class.error]="isFieldInvalid('genre')"
          >
            <option value="">Select a genre</option>
            <option value="Fiction">Fiction</option>
            <option value="Non-Fiction">Non-Fiction</option>
            <option value="Mystery">Mystery</option>
            <option value="Romance">Romance</option>
            <option value="Sci-Fi">Science Fiction</option>
            <option value="Fantasy">Fantasy</option>
            <option value="Biography">Biography</option>
            <option value="History">History</option>
            <option value="Self-Help">Self-Help</option>
            <option value="Technical">Technical</option>
          </select>
          @if (isFieldInvalid('genre')) {
            <div class="error-message">Genre is required</div>
          }
        </div>

        <div class="form-group">
          <label for="description">Description</label>
          <textarea
            id="description"
            formControlName="description"
            class="form-control"
            rows="4"
            placeholder="Optional description of the book"
          ></textarea>
        </div>

        <div class="form-actions">
          <button
            type="submit"
            class="btn btn-primary"
            [disabled]="bookForm.invalid || isSubmitting()"
          >
            @if (isSubmitting()) {
              Saving...
            } @else {
              {{ isEditMode() ? 'Update Book' : 'Add Book' }}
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
    .book-form-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }

    .book-form {
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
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
      padding: 10px;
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

    textarea.form-control {
      resize: vertical;
      min-height: 100px;
    }

    .form-actions {
      display: flex;
      gap: 15px;
      margin-top: 30px;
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

    h2 {
      color: #333;
      margin-bottom: 30px;
    }
  `],
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookFormComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private booksService = inject(BooksService);

  private bookId = signal<number | null>(null);
  protected isSubmitting = signal<boolean>(false);

  isEditMode = computed(() => this.bookId() !== null);

  bookForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    author: ['', Validators.required],
    isbn: ['', Validators.required],
    publishedDate: ['', Validators.required],
    genre: ['', Validators.required],
    description: ['']
  });

  constructor() {
    effect(() => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        const bookId = parseInt(id, 10);
        this.bookId.set(bookId);
        this.loadBook(bookId);
      }
    });
  }

  private loadBook(id: number): void {
    const book = this.booksService.getBookById(id);
    if (book) {
      this.bookForm.patchValue({
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        publishedDate: book.publishedDate.toISOString().split('T')[0],
        genre: book.genre,
        description: book.description || ''
      });
    } else {
      this.router.navigate(['/books']);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.bookForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.bookForm.valid) {
      this.isSubmitting.set(true);

      const formValue: BookForm = this.bookForm.value;

      setTimeout(() => {
        try {
          if (this.isEditMode()) {
            this.booksService.updateBook(this.bookId()!, formValue);
          } else {
            this.booksService.addBook(formValue);
          }
          this.router.navigate(['/books']);
        } catch (error) {
          console.error('Error saving book:', error);
        } finally {
          this.isSubmitting.set(false);
        }
      }, 500);
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.bookForm.controls).forEach(key => {
      const control = this.bookForm.get(key);
      control?.markAsTouched();
    });
  }

  goBack(): void {
    this.router.navigate(['/books']);
  }
}
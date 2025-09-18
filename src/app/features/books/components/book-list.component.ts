import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { BooksService } from '../services/books.service';
import { Book } from '../models/book.model';
import { SearchComponent } from '../../../shared/components/search.component';
import { DateFormatPipe } from '../../../shared/pipes/date-format.pipe';
import { TextHighlightDirective } from '../../../shared/directives/text-highlight.directive';

@Component({
  selector: 'app-book-list',
  template: `
    <div class="book-list-container">
      <div class="header">
        <h2>Books Management</h2>
        <div class="actions">
          <app-search
            placeholder="Search books..."
            [searchTerm]="searchTerm()"
            (searchChange)="onSearchChange($event)"
          />
          <a routerLink="/books/add" class="btn btn-primary">Add Book</a>
        </div>
      </div>

      <div class="book-grid">
        @for (book of filteredBooks(); track book.id) {
          <div class="book-card" [class.unavailable]="!book.available">
            <div class="book-header">
              <h3 [appTextHighlight]="searchTerm()">{{ book.title }}</h3>
              <span class="availability-badge" [class.available]="book.available">
                {{ book.available ? 'Available' : 'Borrowed' }}
              </span>
            </div>
            <p class="author" [appTextHighlight]="searchTerm()">by {{ book.author }}</p>
            <p class="genre">{{ book.genre }}</p>
            <p class="published">Published: {{ book.publishedDate | dateFormat:'short' }}</p>
            <p class="isbn">ISBN: {{ book.isbn }}</p>
            @if (book.description) {
              <p class="description" [appTextHighlight]="searchTerm()">{{ book.description }}</p>
            }
            <div class="actions">
              <a [routerLink]="['/books/edit', book.id]" class="btn btn-secondary">Edit</a>
              <button (click)="toggleAvailability(book.id)" class="btn btn-outline">
                {{ book.available ? 'Mark as Borrowed' : 'Mark as Available' }}
              </button>
              <button (click)="deleteBook(book.id)" class="btn btn-danger">Delete</button>
            </div>
          </div>
        } @empty {
          <div class="no-books">
            <p>No books found.</p>
            <a routerLink="/books/add" class="btn btn-primary">Add your first book</a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .book-list-container {
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .actions {
      display: flex;
      gap: 15px;
      align-items: center;
    }

    .book-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }

    .book-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      transition: transform 0.2s;
    }

    .book-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.15);
    }

    .book-card.unavailable {
      opacity: 0.7;
      border-color: #ffc107;
    }

    .book-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 10px;
    }

    .book-header h3 {
      margin: 0;
      color: #333;
      flex: 1;
      margin-right: 10px;
    }

    .availability-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      background: #dc3545;
      color: white;
    }

    .availability-badge.available {
      background: #28a745;
    }

    .author {
      font-style: italic;
      color: #666;
      margin: 5px 0;
    }

    .genre, .published, .isbn {
      font-size: 14px;
      color: #777;
      margin: 5px 0;
    }

    .description {
      font-size: 14px;
      color: #555;
      margin: 10px 0;
      line-height: 1.4;
    }

    .actions {
      display: flex;
      gap: 10px;
      margin-top: 15px;
      flex-wrap: wrap;
    }

    .btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      font-size: 14px;
      transition: background-color 0.2s;
    }

    .btn-primary {
      background: #007bff;
      color: white;
    }

    .btn-primary:hover {
      background: #0056b3;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background: #545b62;
    }

    .btn-outline {
      background: white;
      color: #007bff;
      border: 1px solid #007bff;
    }

    .btn-outline:hover {
      background: #007bff;
      color: white;
    }

    .btn-danger {
      background: #dc3545;
      color: white;
    }

    .btn-danger:hover {
      background: #c82333;
    }

    .no-books {
      grid-column: 1 / -1;
      text-align: center;
      padding: 40px;
      color: #666;
    }

    :global(.highlight) {
      background-color: yellow;
      font-weight: bold;
    }
  `],
  imports: [CommonModule, RouterModule, SearchComponent, DateFormatPipe, TextHighlightDirective],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookListComponent {
  private booksService = inject(BooksService);

  searchTerm = signal<string>('');

  books = this.booksService.allBooks;

  filteredBooks = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.books();

    return this.books().filter(book =>
      book.title.toLowerCase().includes(term) ||
      book.author.toLowerCase().includes(term) ||
      book.genre.toLowerCase().includes(term) ||
      book.isbn.includes(term)
    );
  });

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
  }

  toggleAvailability(id: number): void {
    this.booksService.toggleAvailability(id);
  }

  deleteBook(id: number): void {
    if (confirm('Are you sure you want to delete this book?')) {
      this.booksService.deleteBook(id);
    }
  }
}
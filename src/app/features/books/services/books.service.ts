import { Injectable, signal } from '@angular/core';
import { Book, BookForm } from '../models/book.model';

@Injectable({
  providedIn: 'root'
})
export class BooksService {
  private books = signal<Book[]>([
    {
      id: 1,
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      isbn: '9780743273565',
      publishedDate: new Date('1925-04-10'),
      genre: 'Fiction',
      available: true,
      description: 'A classic American novel'
    },
    {
      id: 2,
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      isbn: '9780446310789',
      publishedDate: new Date('1960-07-11'),
      genre: 'Fiction',
      available: false,
      description: 'A story of racial injustice and childhood innocence'
    },
    {
      id: 3,
      title: '1984',
      author: 'George Orwell',
      isbn: '9780451524935',
      publishedDate: new Date('1949-06-08'),
      genre: 'Dystopian Fiction',
      available: true,
      description: 'A dystopian social science fiction novel'
    }
  ]);

  private nextId = signal(4);

  allBooks = this.books.asReadonly();

  getBooks(): Book[] {
    return this.books();
  }

  getBookById(id: number): Book | undefined {
    return this.books().find(book => book.id === id);
  }

  addBook(bookForm: BookForm): Book {
    const newBook: Book = {
      id: this.nextId(),
      title: bookForm.title,
      author: bookForm.author,
      isbn: bookForm.isbn,
      publishedDate: new Date(bookForm.publishedDate),
      genre: bookForm.genre,
      available: true,
      description: bookForm.description
    };

    this.books.update(books => [...books, newBook]);
    this.nextId.update(id => id + 1);
    return newBook;
  }

  updateBook(id: number, bookForm: BookForm): Book | null {
    const bookIndex = this.books().findIndex(book => book.id === id);
    if (bookIndex === -1) return null;

    const updatedBook: Book = {
      id,
      title: bookForm.title,
      author: bookForm.author,
      isbn: bookForm.isbn,
      publishedDate: new Date(bookForm.publishedDate),
      genre: bookForm.genre,
      available: this.books()[bookIndex].available,
      description: bookForm.description
    };

    this.books.update(books =>
      books.map(book => book.id === id ? updatedBook : book)
    );

    return updatedBook;
  }

  deleteBook(id: number): boolean {
    const initialLength = this.books().length;
    this.books.update(books => books.filter(book => book.id !== id));
    return this.books().length < initialLength;
  }

  toggleAvailability(id: number): boolean {
    const book = this.getBookById(id);
    if (!book) return false;

    this.books.update(books =>
      books.map(b => b.id === id ? { ...b, available: !b.available } : b)
    );
    return true;
  }
}
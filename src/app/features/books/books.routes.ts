import { Routes } from '@angular/router';

export const BOOKS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/book-list.component').then(m => m.BookListComponent)
  },
  {
    path: 'add',
    loadComponent: () => import('./components/book-form.component').then(m => m.BookFormComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./components/book-form.component').then(m => m.BookFormComponent)
  }
];
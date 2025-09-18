import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'books',
    loadChildren: () => import('./features/books/books.routes').then(m => m.BOOKS_ROUTES),
    canActivate: [AuthGuard]
  },
  {
    path: 'members',
    loadChildren: () => import('./features/members/members.routes').then(m => m.MEMBERS_ROUTES),
    canActivate: [AuthGuard]
  },
  {
    path: 'lending',
    loadChildren: () => import('./features/lending/lending.routes').then(m => m.LENDING_ROUTES),
    canActivate: [AuthGuard]
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];

import { Routes } from '@angular/router';

export const LENDING_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/lending-dashboard.component').then(m => m.LendingDashboardComponent)
  },
  {
    path: 'new-loan',
    loadComponent: () => import('./components/new-loan.component').then(m => m.NewLoanComponent)
  },
  {
    path: 'reports',
    loadComponent: () => import('./components/lending-reports.component').then(m => m.LendingReportsComponent)
  }
];
import { Routes } from '@angular/router';

export const MEMBERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/member-list.component').then(m => m.MemberListComponent)
  },
  {
    path: 'add',
    loadComponent: () => import('./components/member-form.component').then(m => m.MemberFormComponent)
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./components/member-form.component').then(m => m.MemberFormComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./components/member-details.component').then(m => m.MemberDetailsComponent)
  }
];
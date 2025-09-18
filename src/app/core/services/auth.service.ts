import { Injectable, signal, computed } from '@angular/core';

export interface User {
  id: number;
  username: string;
  role: 'admin' | 'librarian' | 'member';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser = signal<User | null>(null);
  private isAuthenticated = signal<boolean>(false);

  user = this.currentUser.asReadonly();
  authenticated = this.isAuthenticated.asReadonly();
  isAdmin = computed(() => this.currentUser()?.role === 'admin');
  isLibrarian = computed(() => this.currentUser()?.role === 'librarian');

  login(username: string, password: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (username === 'admin' && password === 'admin') {
          this.currentUser.set({
            id: 1,
            username: 'admin',
            role: 'admin'
          });
          this.isAuthenticated.set(true);
          resolve(true);
        } else if (username === 'librarian' && password === 'librarian') {
          this.currentUser.set({
            id: 2,
            username: 'librarian',
            role: 'librarian'
          });
          this.isAuthenticated.set(true);
          resolve(true);
        } else {
          resolve(false);
        }
      }, 1000);
    });
  }

  logout(): void {
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
  }

  hasRole(role: string): boolean {
    return this.currentUser()?.role === role;
  }
}
import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './core/services/auth.service';
import { LibraryConfigService } from './core/singleton/library-config.service';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterModule],
  template: `
    @if (authService.authenticated()) {
      <div class="app-layout">
        <nav class="sidebar">
          <div class="sidebar-header">
            <h2>📚 Library System</h2>
          </div>

          <ul class="nav-menu">
            <li>
              <a routerLink="/dashboard" routerLinkActive="active">
                <span class="nav-icon">🏠</span>
                Dashboard
              </a>
            </li>
            <li>
              <a routerLink="/books" routerLinkActive="active">
                <span class="nav-icon">📖</span>
                Books
              </a>
            </li>
            <li>
              <a routerLink="/members" routerLinkActive="active">
                <span class="nav-icon">👥</span>
                Members
              </a>
            </li>
            <li>
              <a routerLink="/lending" routerLinkActive="active">
                <span class="nav-icon">📝</span>
                Lending
              </a>
            </li>
          </ul>
        </nav>

        <div class="main-content">
          <header class="top-header">
            <div class="header-left">
              <h1>Library Management System</h1>
            </div>
            <div class="header-right">
              <div class="user-info">
                <span class="user-name">{{ authService.user()?.username }}</span>
                <span class="user-role">({{ authService.user()?.role }})</span>
              </div>
              <div class="settings-controls">
                <button (click)="toggleTheme()" class="theme-btn" [title]="'Switch to ' + (libraryConfig.currentTheme() === 'light' ? 'dark' : 'light') + ' theme'">
                  {{ libraryConfig.currentTheme() === 'light' ? '🌙' : '☀️' }}
                </button>
                <div class="library-status" [class.open]="libraryConfig.isLibraryOpen()" [title]="libraryConfig.isLibraryOpen() ? 'Library is open' : 'Library is closed'">
                  {{ libraryConfig.isLibraryOpen() ? '🏛️ Open' : '🔒 Closed' }}
                </div>
              </div>
              <button (click)="logout()" class="logout-btn">
                Logout
              </button>
            </div>
          </header>

          <main class="content">
            <router-outlet />
          </main>
        </div>
      </div>
    } @else {
      <router-outlet />
    }
  `,
  styles: [`
    .app-layout {
      display: flex;
      height: 100vh;
      background: #f5f5f5;
    }

    .sidebar {
      width: 250px;
      background: #2c3e50;
      color: white;
      flex-shrink: 0;
    }

    .sidebar-header {
      padding: 20px;
      border-bottom: 1px solid #34495e;
    }

    .sidebar-header h2 {
      margin: 0;
      font-size: 1.3rem;
      font-weight: 600;
    }

    .nav-menu {
      list-style: none;
      padding: 0;
      margin: 20px 0;
    }

    .nav-menu li {
      margin: 0;
    }

    .nav-menu a {
      display: flex;
      align-items: center;
      padding: 12px 20px;
      color: white;
      text-decoration: none;
      transition: background-color 0.2s;
    }

    .nav-menu a:hover {
      background: #34495e;
    }

    .nav-menu a.active {
      background: #3498db;
      border-right: 3px solid #2980b9;
    }

    .nav-icon {
      margin-right: 10px;
      font-size: 1.1rem;
    }

    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .top-header {
      background: white;
      padding: 15px 25px;
      border-bottom: 1px solid #ddd;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .header-left h1 {
      margin: 0;
      color: #2c3e50;
      font-size: 1.4rem;
      font-weight: 600;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }

    .user-name {
      font-weight: 600;
      color: #2c3e50;
    }

    .user-role {
      font-size: 0.85rem;
      color: #7f8c8d;
      text-transform: capitalize;
    }

    .logout-btn {
      padding: 8px 16px;
      background: #e74c3c;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      transition: background-color 0.2s;
    }

    .logout-btn:hover {
      background: #c0392b;
    }

    .content {
      flex: 1;
      overflow-y: auto;
      background: #f8f9fa;
    }

    @media (max-width: 768px) {
      .app-layout {
        flex-direction: column;
      }

      .sidebar {
        width: 100%;
        height: auto;
      }

      .nav-menu {
        display: flex;
        overflow-x: auto;
        margin: 0;
        padding: 10px;
      }

      .nav-menu li {
        flex-shrink: 0;
      }

      .nav-menu a {
        padding: 8px 12px;
        margin-right: 5px;
        border-radius: 4px;
        white-space: nowrap;
      }

      .header-left h1 {
        font-size: 1.2rem;
      }

      .user-info {
        display: none;
      }
    }
  `]
})
export class App {
  protected authService = inject(AuthService);
  protected libraryConfig = inject(LibraryConfigService);
  private router = inject(Router);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  toggleTheme(): void {
    const currentTheme = this.libraryConfig.getCurrentTheme();
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    this.libraryConfig.setTheme(newTheme);
  }
}

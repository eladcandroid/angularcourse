import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-not-found',
  template: `
    <div class="not-found-container">
      <div class="not-found-content">
        <div class="error-code">404</div>
        <h1>Page Not Found</h1>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <div class="actions">
          <a routerLink="/dashboard" class="btn btn-primary">Go to Dashboard</a>
          <button (click)="goBack()" class="btn btn-secondary">Go Back</button>
        </div>
      </div>
      <div class="error-illustration">
        📚🔍
      </div>
    </div>
  `,
  styles: [`
    .not-found-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      padding: 20px;
      text-align: center;
    }

    .not-found-content {
      max-width: 500px;
    }

    .error-code {
      font-size: 8rem;
      font-weight: bold;
      color: #007bff;
      margin-bottom: 20px;
      line-height: 1;
    }

    h1 {
      font-size: 2.5rem;
      color: #333;
      margin: 0 0 15px 0;
    }

    p {
      font-size: 1.1rem;
      color: #666;
      margin: 0 0 30px 0;
      line-height: 1.6;
    }

    .actions {
      display: flex;
      gap: 15px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      font-size: 16px;
      font-weight: 500;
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

    .error-illustration {
      font-size: 4rem;
      margin-top: 30px;
      opacity: 0.7;
    }

    @media (max-width: 768px) {
      .error-code {
        font-size: 6rem;
      }

      h1 {
        font-size: 2rem;
      }

      p {
        font-size: 1rem;
      }

      .actions {
        flex-direction: column;
        align-items: center;
      }

      .btn {
        width: 200px;
      }
    }
  `],
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotFoundComponent {
  goBack(): void {
    window.history.back();
  }
}
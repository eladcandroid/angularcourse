import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { BooksService } from '../books/services/books.service';
import { MembersService } from '../members/services/members.service';
import { LendingService } from '../lending/services/lending.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1>Library Management Dashboard</h1>
        <p>Welcome back, {{ user()?.username }}!</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card books">
          <div class="stat-icon">📚</div>
          <div class="stat-content">
            <h3>{{ totalBooks() }}</h3>
            <p>Total Books</p>
            <div class="stat-detail">{{ availableBooks() }} available</div>
          </div>
          <a routerLink="/books" class="stat-link">View Books →</a>
        </div>

        <div class="stat-card members">
          <div class="stat-icon">👥</div>
          <div class="stat-content">
            <h3>{{ totalMembers() }}</h3>
            <p>Total Members</p>
            <div class="stat-detail">{{ activeMembers() }} active</div>
          </div>
          <a routerLink="/members" class="stat-link">View Members →</a>
        </div>

        <div class="stat-card loans">
          <div class="stat-icon">📖</div>
          <div class="stat-content">
            <h3>{{ activeLoans() }}</h3>
            <p>Active Loans</p>
            <div class="stat-detail">{{ overdueLoans() }} overdue</div>
          </div>
          <a routerLink="/lending" class="stat-link">View Lending →</a>
        </div>

        <div class="stat-card reports">
          <div class="stat-icon">📊</div>
          <div class="stat-content">
            <h3>{{ returnRate() }}%</h3>
            <p>Return Rate</p>
            <div class="stat-detail">Overall performance</div>
          </div>
          <a routerLink="/lending/reports" class="stat-link">View Reports →</a>
        </div>
      </div>

      <div class="dashboard-sections">
        <div class="section">
          <h2>Quick Actions</h2>
          <div class="quick-actions">
            <a routerLink="/books/add" class="action-btn primary">
              <span class="action-icon">➕</span>
              Add New Book
            </a>
            <a routerLink="/members/add" class="action-btn secondary">
              <span class="action-icon">👤</span>
              Add New Member
            </a>
            <a routerLink="/lending/new-loan" class="action-btn tertiary">
              <span class="action-icon">📝</span>
              Create New Loan
            </a>
          </div>
        </div>

        <div class="section">
          <h2>Recent Activity</h2>
          <div class="activity-list">
            @if (recentLoans().length > 0) {
              @for (loan of recentLoans(); track loan.id) {
                <div class="activity-item">
                  <div class="activity-icon" [class]="loan.status">
                    @if (loan.status === 'active') {
                      📖
                    } @else {
                      ✅
                    }
                  </div>
                  <div class="activity-content">
                    <div class="activity-title">
                      {{ loan.memberName }}
                      @if (loan.status === 'active') {
                        borrowed
                      } @else {
                        returned
                      }
                      "{{ loan.bookTitle }}"
                    </div>
                    <div class="activity-time">
                      @if (loan.status === 'active') {
                        {{ loan.borrowDate | date:'short' }}
                      } @else {
                        {{ loan.returnDate | date:'short' }}
                      }
                    </div>
                  </div>
                </div>
              }
            } @else {
              <div class="no-activity">
                <p>No recent activity found.</p>
              </div>
            }
          </div>
        </div>

        @if (overdueLoans() > 0) {
          <div class="section alert">
            <h2>⚠️ Attention Required</h2>
            <div class="alert-content">
              <p>There are <strong>{{ overdueLoans() }}</strong> overdue books that need attention.</p>
              <a routerLink="/lending" [queryParams]="{filter: 'overdue'}" class="btn btn-warning">
                View Overdue Books
              </a>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .dashboard-header {
      margin-bottom: 30px;
    }

    .dashboard-header h1 {
      color: #333;
      margin: 0 0 10px 0;
      font-size: 2.5rem;
    }

    .dashboard-header p {
      color: #666;
      margin: 0;
      font-size: 1.1rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 25px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      transition: transform 0.2s, box-shadow 0.2s;
      position: relative;
      overflow: hidden;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 15px rgba(0,0,0,0.15);
    }

    .stat-card.books {
      border-left: 4px solid #007bff;
    }

    .stat-card.members {
      border-left: 4px solid #28a745;
    }

    .stat-card.loans {
      border-left: 4px solid #ffc107;
    }

    .stat-card.reports {
      border-left: 4px solid #17a2b8;
    }

    .stat-icon {
      font-size: 2.5rem;
      margin-bottom: 15px;
      display: block;
    }

    .stat-content h3 {
      font-size: 2.5rem;
      margin: 0 0 5px 0;
      color: #333;
      font-weight: bold;
    }

    .stat-content p {
      margin: 0 0 8px 0;
      color: #666;
      font-size: 1.1rem;
    }

    .stat-detail {
      font-size: 0.9rem;
      color: #999;
    }

    .stat-link {
      position: absolute;
      bottom: 15px;
      right: 20px;
      color: #007bff;
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .stat-link:hover {
      color: #0056b3;
    }

    .dashboard-sections {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 30px;
    }

    .section {
      background: white;
      border-radius: 12px;
      padding: 25px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    }

    .section.alert {
      border-left: 4px solid #dc3545;
      background: #fff5f5;
    }

    .section h2 {
      margin: 0 0 20px 0;
      color: #333;
      font-size: 1.3rem;
    }

    .quick-actions {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 15px 20px;
      border-radius: 8px;
      text-decoration: none;
      transition: background-color 0.2s;
      font-weight: 500;
    }

    .action-btn.primary {
      background: #007bff;
      color: white;
    }

    .action-btn.primary:hover {
      background: #0056b3;
    }

    .action-btn.secondary {
      background: #28a745;
      color: white;
    }

    .action-btn.secondary:hover {
      background: #1e7e34;
    }

    .action-btn.tertiary {
      background: #ffc107;
      color: #212529;
    }

    .action-btn.tertiary:hover {
      background: #e0a800;
    }

    .action-icon {
      font-size: 1.2rem;
    }

    .activity-list {
      max-height: 300px;
      overflow-y: auto;
    }

    .activity-item {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 12px 0;
      border-bottom: 1px solid #eee;
    }

    .activity-item:last-child {
      border-bottom: none;
    }

    .activity-icon {
      font-size: 1.5rem;
      width: 40px;
      text-align: center;
    }

    .activity-content {
      flex: 1;
    }

    .activity-title {
      font-weight: 500;
      color: #333;
      margin-bottom: 3px;
    }

    .activity-time {
      font-size: 0.85rem;
      color: #999;
    }

    .no-activity {
      text-align: center;
      color: #666;
      padding: 40px 20px;
    }

    .alert-content {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .alert-content p {
      margin: 0;
      color: #721c24;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      transition: background-color 0.2s;
      font-weight: 500;
    }

    .btn-warning {
      background: #ffc107;
      color: #212529;
    }

    .btn-warning:hover {
      background: #e0a800;
    }

    @media (max-width: 768px) {
      .dashboard-sections {
        grid-template-columns: 1fr;
      }

      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .dashboard-header h1 {
        font-size: 2rem;
      }
    }
  `],
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private booksService = inject(BooksService);
  private membersService = inject(MembersService);
  private lendingService = inject(LendingService);
  private authService = inject(AuthService);

  user = this.authService.user;

  totalBooks = computed(() => this.booksService.allBooks().length);

  availableBooks = computed(() =>
    this.booksService.allBooks().filter(book => book.available).length
  );

  totalMembers = computed(() => this.membersService.allMembers().length);

  activeMembers = computed(() =>
    this.membersService.allMembers().filter(member => member.active).length
  );

  activeLoans = computed(() => this.lendingService.activeLoans().length);

  overdueLoans = computed(() => this.lendingService.overdueLoans().length);

  recentLoans = computed(() => {
    const loans = this.lendingService.allLoans();
    return loans
      .sort((a, b) => {
        const aDate = a.returnDate || a.borrowDate;
        const bDate = b.returnDate || b.borrowDate;
        return bDate.getTime() - aDate.getTime();
      })
      .slice(0, 5);
  });

  returnRate = computed(() => {
    const loans = this.lendingService.allLoans();
    if (loans.length === 0) return 100;

    const returnedLoans = loans.filter(loan => loan.status === 'returned');
    return Math.round((returnedLoans.length / loans.length) * 100);
  });

  constructor() {
    // Update loan statuses on dashboard load
    this.lendingService.updateLoanStatus();
  }
}
import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { LendingService } from '../services/lending.service';
import { LoanRecord } from '../models/lending.model';
import { SearchComponent } from '../../../shared/components/search.component';
import { DateFormatPipe } from '../../../shared/pipes/date-format.pipe';
import { TextHighlightDirective } from '../../../shared/directives/text-highlight.directive';

@Component({
  selector: 'app-lending-dashboard',
  template: `
    <div class="lending-dashboard">
      <div class="header">
        <h2>Lending Management</h2>
        <div class="actions">
          <app-search
            placeholder="Search loans..."
            [searchTerm]="searchTerm()"
            (searchChange)="onSearchChange($event)"
          />
          <a routerLink="/lending/new-loan" class="btn btn-primary">New Loan</a>
          <a routerLink="/lending/reports" class="btn btn-info">Reports</a>
        </div>
      </div>

      <div class="quick-stats">
        <div class="stat-card">
          <h3>{{ activeLoans().length }}</h3>
          <p>Active Loans</p>
        </div>
        <div class="stat-card overdue">
          <h3>{{ overdueLoans().length }}</h3>
          <p>Overdue</p>
        </div>
        <div class="stat-card">
          <h3>{{ returnedToday().length }}</h3>
          <p>Returned Today</p>
        </div>
        <div class="stat-card">
          <h3>{{ borrowedToday().length }}</h3>
          <p>Borrowed Today</p>
        </div>
      </div>

      <div class="filter-tabs">
        <button
          class="tab-button"
          [class.active]="activeFilter() === 'all'"
          (click)="setFilter('all')"
        >
          All Loans
        </button>
        <button
          class="tab-button"
          [class.active]="activeFilter() === 'active'"
          (click)="setFilter('active')"
        >
          Active
        </button>
        <button
          class="tab-button"
          [class.active]="activeFilter() === 'overdue'"
          (click)="setFilter('overdue')"
        >
          Overdue
        </button>
        <button
          class="tab-button"
          [class.active]="activeFilter() === 'returned'"
          (click)="setFilter('returned')"
        >
          Returned
        </button>
      </div>

      <div class="loans-table">
        <div class="table-header">
          <div>Member</div>
          <div>Book</div>
          <div>Borrow Date</div>
          <div>Due Date</div>
          <div>Return Date</div>
          <div>Status</div>
          <div>Actions</div>
        </div>

        @for (loan of displayedLoans(); track loan.id) {
          <div class="table-row" [class]="loan.status">
            <div class="member-name" [appTextHighlight]="searchTerm()">
              {{ loan.memberName }}
            </div>
            <div class="book-title" [appTextHighlight]="searchTerm()">
              {{ loan.bookTitle }}
            </div>
            <div>{{ loan.borrowDate | dateFormat:'short' }}</div>
            <div [class.overdue]="isOverdue(loan)">
              {{ loan.dueDate | dateFormat:'short' }}
              @if (isOverdue(loan)) {
                <span class="overdue-indicator">!</span>
              }
            </div>
            <div>
              @if (loan.returnDate) {
                {{ loan.returnDate | dateFormat:'short' }}
              } @else {
                -
              }
            </div>
            <div>
              <span class="status-badge" [class]="loan.status">
                {{ loan.status | titlecase }}
              </span>
              @if (loan.renewalCount > 0) {
                <span class="renewal-count">({{ loan.renewalCount }} renewals)</span>
              }
            </div>
            <div class="actions">
              @if (loan.status === 'active') {
                <button (click)="returnBook(loan.id)" class="btn btn-success btn-sm">
                  Return
                </button>
                @if (loan.renewalCount < 2) {
                  <button (click)="renewLoan(loan.id)" class="btn btn-outline btn-sm">
                    Renew
                  </button>
                }
              }
              @if (loan.notes) {
                <button class="btn btn-info btn-sm" title="{{ loan.notes }}">
                  Notes
                </button>
              }
            </div>
          </div>
        } @empty {
          <div class="no-loans">
            <p>No loans found matching your criteria.</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .lending-dashboard {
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

    .quick-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .stat-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      text-align: center;
      border-left: 4px solid #007bff;
    }

    .stat-card.overdue {
      border-left-color: #dc3545;
    }

    .stat-card h3 {
      font-size: 2rem;
      margin: 0 0 10px 0;
      color: #333;
    }

    .stat-card p {
      margin: 0;
      color: #666;
      font-weight: 500;
    }

    .filter-tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
      border-bottom: 1px solid #ddd;
    }

    .tab-button {
      padding: 10px 20px;
      border: none;
      background: none;
      cursor: pointer;
      color: #666;
      border-bottom: 2px solid transparent;
      transition: all 0.2s;
    }

    .tab-button:hover {
      color: #007bff;
    }

    .tab-button.active {
      color: #007bff;
      border-bottom-color: #007bff;
    }

    .loans-table {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .table-header {
      display: grid;
      grid-template-columns: 1.5fr 2fr 1fr 1fr 1fr 1fr 1.5fr;
      background: #f8f9fa;
      padding: 15px;
      font-weight: bold;
      color: #333;
      border-bottom: 1px solid #ddd;
    }

    .table-row {
      display: grid;
      grid-template-columns: 1.5fr 2fr 1fr 1fr 1fr 1fr 1.5fr;
      padding: 15px;
      border-bottom: 1px solid #eee;
      align-items: center;
    }

    .table-row:last-child {
      border-bottom: none;
    }

    .table-row.overdue {
      background: rgba(220,53,69,0.05);
    }

    .member-name,
    .book-title {
      font-weight: 500;
    }

    .overdue {
      color: #dc3545;
      font-weight: bold;
    }

    .overdue-indicator {
      color: #dc3545;
      font-weight: bold;
      margin-left: 5px;
    }

    .status-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .status-badge.active {
      background: #fff3cd;
      color: #856404;
    }

    .status-badge.returned {
      background: #d4edda;
      color: #155724;
    }

    .status-badge.overdue {
      background: #f8d7da;
      color: #721c24;
    }

    .renewal-count {
      font-size: 11px;
      color: #666;
      margin-left: 5px;
    }

    .actions {
      display: flex;
      gap: 5px;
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

    .btn-sm {
      padding: 4px 8px;
      font-size: 12px;
    }

    .btn-primary {
      background: #007bff;
      color: white;
    }

    .btn-primary:hover {
      background: #0056b3;
    }

    .btn-info {
      background: #17a2b8;
      color: white;
    }

    .btn-info:hover {
      background: #138496;
    }

    .btn-success {
      background: #28a745;
      color: white;
    }

    .btn-success:hover {
      background: #218838;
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

    .no-loans {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    :global(.highlight) {
      background-color: yellow;
      font-weight: bold;
    }

    @media (max-width: 768px) {
      .table-header,
      .table-row {
        grid-template-columns: 1fr;
        gap: 10px;
      }

      .quick-stats {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `],
  imports: [CommonModule, RouterModule, SearchComponent, DateFormatPipe, TextHighlightDirective],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LendingDashboardComponent {
  private lendingService = inject(LendingService);

  searchTerm = signal<string>('');
  activeFilter = signal<'all' | 'active' | 'overdue' | 'returned'>('all');

  loans = this.lendingService.allLoans;
  activeLoans = this.lendingService.activeLoans;
  overdueLoans = this.lendingService.overdueLoans;

  filteredLoans = computed(() => {
    const term = this.searchTerm().toLowerCase();
    let loans = this.loans();

    if (term) {
      loans = loans.filter(loan =>
        loan.memberName.toLowerCase().includes(term) ||
        loan.bookTitle.toLowerCase().includes(term)
      );
    }

    return loans;
  });

  displayedLoans = computed(() => {
    const filter = this.activeFilter();
    const filtered = this.filteredLoans();

    switch (filter) {
      case 'active':
        return filtered.filter(loan => loan.status === 'active');
      case 'overdue':
        return filtered.filter(loan => loan.status === 'overdue');
      case 'returned':
        return filtered.filter(loan => loan.status === 'returned');
      default:
        return filtered;
    }
  });

  returnedToday = computed(() => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    return this.loans().filter(loan =>
      loan.returnDate &&
      loan.returnDate >= todayStart &&
      loan.returnDate < todayEnd
    );
  });

  borrowedToday = computed(() => {
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    return this.loans().filter(loan =>
      loan.borrowDate >= todayStart &&
      loan.borrowDate < todayEnd
    );
  });

  constructor() {
    // Update loan statuses on component initialization
    this.lendingService.updateLoanStatus();
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
  }

  setFilter(filter: 'all' | 'active' | 'overdue' | 'returned'): void {
    this.activeFilter.set(filter);
  }

  returnBook(loanId: number): void {
    if (confirm('Are you sure you want to mark this book as returned?')) {
      this.lendingService.returnBook(loanId);
    }
  }

  renewLoan(loanId: number): void {
    if (confirm('Are you sure you want to renew this loan for 2 more weeks?')) {
      const success = this.lendingService.renewLoan(loanId);
      if (!success) {
        alert('Cannot renew this loan. Maximum renewals reached.');
      }
    }
  }

  isOverdue(loan: LoanRecord): boolean {
    return loan.status === 'active' && loan.dueDate < new Date();
  }
}
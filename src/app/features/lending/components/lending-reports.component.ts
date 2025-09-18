import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { LendingService } from '../services/lending.service';
import { DateFormatPipe } from '../../../shared/pipes/date-format.pipe';

@Component({
  selector: 'app-lending-reports',
  template: `
    <div class="reports-container">
      <div class="header">
        <button routerLink="/lending" class="btn btn-secondary">← Back to Lending</button>
        <h2>Lending Reports</h2>
        <button (click)="refreshReports()" class="btn btn-primary">Refresh</button>
      </div>

      <div class="reports-grid">
        <!-- Summary Statistics -->
        <div class="report-card full-width">
          <h3>Summary Statistics</h3>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-number">{{ report().totalActiveLoans }}</div>
              <div class="stat-label">Active Loans</div>
            </div>
            <div class="stat-item overdue">
              <div class="stat-number">{{ report().totalOverdueLoans }}</div>
              <div class="stat-label">Overdue Loans</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ report().totalReturnedToday }}</div>
              <div class="stat-label">Returned Today</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ report().totalBorrowedToday }}</div>
              <div class="stat-label">Borrowed Today</div>
            </div>
          </div>
        </div>

        <!-- Popular Books -->
        <div class="report-card">
          <h3>Most Popular Books</h3>
          @if (report().popularBooks.length > 0) {
            <div class="list-container">
              @for (book of report().popularBooks; track book.bookTitle) {
                <div class="list-item">
                  <div class="item-info">
                    <div class="item-title">{{ book.bookTitle }}</div>
                    <div class="item-subtitle">{{ book.borrowCount }} times borrowed</div>
                  </div>
                  <div class="item-chart">
                    <div
                      class="chart-bar"
                      [style.width.%]="getPercentage(book.borrowCount, maxBorrowCount())"
                    ></div>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="no-data">No borrowing data available</div>
          }
        </div>

        <!-- Active Members -->
        <div class="report-card">
          <h3>Most Active Members</h3>
          @if (report().activeMembers.length > 0) {
            <div class="list-container">
              @for (member of report().activeMembers; track member.memberName) {
                <div class="list-item">
                  <div class="item-info">
                    <div class="item-title">{{ member.memberName }}</div>
                    <div class="item-subtitle">{{ member.activeLoans }} active loans</div>
                  </div>
                  <div class="item-chart">
                    <div
                      class="chart-bar"
                      [style.width.%]="getPercentage(member.activeLoans, maxActiveLoans())"
                    ></div>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="no-data">No active members</div>
          }
        </div>

        <!-- Overdue Analysis -->
        <div class="report-card">
          <h3>Overdue Analysis</h3>
          <div class="analysis-content">
            @if (overdueLoans().length > 0) {
              <div class="overdue-summary">
                <p><strong>{{ overdueLoans().length }}</strong> books are currently overdue</p>
                <div class="overdue-list">
                  @for (loan of overdueLoans(); track loan.id; let i = $index) {
                    @if (i < 5) {
                      <div class="overdue-item">
                        <div class="overdue-book">{{ loan.bookTitle }}</div>
                        <div class="overdue-member">{{ loan.memberName }}</div>
                        <div class="overdue-days">{{ getDaysOverdue(loan.dueDate) }} days overdue</div>
                      </div>
                    }
                  }
                  @if (overdueLoans().length > 5) {
                    <div class="more-items">
                      and {{ overdueLoans().length - 5 }} more...
                    </div>
                  }
                </div>
              </div>
            } @else {
              <div class="no-overdue">
                <div class="success-icon">✓</div>
                <p>No overdue books! Great job!</p>
              </div>
            }
          </div>
        </div>

        <!-- Lending Trends -->
        <div class="report-card">
          <h3>Lending Trends</h3>
          <div class="trends-content">
            <div class="trend-item">
              <div class="trend-label">Average Loan Duration</div>
              <div class="trend-value">{{ averageLoanDuration() }} days</div>
            </div>
            <div class="trend-item">
              <div class="trend-label">Total Books in Circulation</div>
              <div class="trend-value">{{ totalBooksInCirculation() }}</div>
            </div>
            <div class="trend-item">
              <div class="trend-label">Most Active Day</div>
              <div class="trend-value">{{ mostActiveDay() }}</div>
            </div>
            <div class="trend-item">
              <div class="trend-label">Return Rate</div>
              <div class="trend-value">{{ returnRate() }}%</div>
            </div>
          </div>
        </div>
      </div>

      <div class="report-footer">
        <p class="last-updated">
          Last updated: {{ lastUpdated | dateFormat:'datetime' }}
        </p>
      </div>
    </div>
  `,
  styles: [`
    .reports-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .header h2 {
      margin: 0;
      color: #333;
    }

    .reports-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .report-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      padding: 20px;
    }

    .report-card.full-width {
      grid-column: 1 / -1;
    }

    .report-card h3 {
      margin: 0 0 20px 0;
      color: #333;
      padding-bottom: 10px;
      border-bottom: 2px solid #007bff;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 20px;
    }

    .stat-item {
      text-align: center;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #007bff;
    }

    .stat-item.overdue {
      border-left-color: #dc3545;
    }

    .stat-number {
      font-size: 2rem;
      font-weight: bold;
      color: #333;
      margin-bottom: 5px;
    }

    .stat-label {
      color: #666;
      font-size: 14px;
    }

    .list-container {
      max-height: 300px;
      overflow-y: auto;
    }

    .list-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #eee;
    }

    .list-item:last-child {
      border-bottom: none;
    }

    .item-info {
      flex: 1;
    }

    .item-title {
      font-weight: 500;
      color: #333;
    }

    .item-subtitle {
      font-size: 14px;
      color: #666;
    }

    .item-chart {
      width: 100px;
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      margin-left: 15px;
      position: relative;
    }

    .chart-bar {
      height: 100%;
      background: #007bff;
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .no-data {
      text-align: center;
      color: #666;
      padding: 40px 20px;
    }

    .analysis-content {
      min-height: 200px;
    }

    .overdue-summary p {
      margin-bottom: 15px;
      color: #dc3545;
      font-weight: 500;
    }

    .overdue-list {
      max-height: 200px;
      overflow-y: auto;
    }

    .overdue-item {
      padding: 8px 0;
      border-bottom: 1px solid #f8d7da;
      font-size: 14px;
    }

    .overdue-book {
      font-weight: 500;
      color: #333;
    }

    .overdue-member {
      color: #666;
    }

    .overdue-days {
      color: #dc3545;
      font-weight: 500;
    }

    .more-items {
      padding: 8px 0;
      color: #666;
      font-style: italic;
    }

    .no-overdue {
      text-align: center;
      padding: 40px 20px;
    }

    .success-icon {
      font-size: 3rem;
      color: #28a745;
      margin-bottom: 10px;
    }

    .trends-content {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
    }

    .trend-item {
      text-align: center;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .trend-label {
      font-size: 14px;
      color: #666;
      margin-bottom: 8px;
    }

    .trend-value {
      font-size: 1.5rem;
      font-weight: bold;
      color: #007bff;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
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

    .report-footer {
      text-align: center;
      padding: 20px;
      color: #666;
      border-top: 1px solid #eee;
    }

    .last-updated {
      margin: 0;
      font-size: 14px;
    }

    @media (max-width: 768px) {
      .reports-grid {
        grid-template-columns: 1fr;
      }

      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .trends-content {
        grid-template-columns: 1fr;
      }
    }
  `],
  imports: [CommonModule, RouterModule, DateFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LendingReportsComponent {
  private lendingService = inject(LendingService);

  lastUpdated = new Date();

  report = computed(() => this.lendingService.generateReport());

  overdueLoans = computed(() => this.lendingService.overdueLoans());

  maxBorrowCount = computed(() => {
    const counts = this.report().popularBooks.map(book => book.borrowCount);
    return Math.max(...counts, 1);
  });

  maxActiveLoans = computed(() => {
    const counts = this.report().activeMembers.map(member => member.activeLoans);
    return Math.max(...counts, 1);
  });

  averageLoanDuration = computed(() => {
    const returnedLoans = this.lendingService.allLoans().filter(loan => loan.returnDate);
    if (returnedLoans.length === 0) return 0;

    const totalDays = returnedLoans.reduce((sum, loan) => {
      const borrowTime = loan.borrowDate.getTime();
      const returnTime = loan.returnDate!.getTime();
      const days = Math.ceil((returnTime - borrowTime) / (1000 * 60 * 60 * 24));
      return sum + days;
    }, 0);

    return Math.round(totalDays / returnedLoans.length);
  });

  totalBooksInCirculation = computed(() => {
    const uniqueBooks = new Set(
      this.lendingService.allLoans().map(loan => loan.bookId)
    );
    return uniqueBooks.size;
  });

  mostActiveDay = computed(() => {
    const dayCount = new Map<string, number>();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    this.lendingService.allLoans().forEach(loan => {
      const dayName = days[loan.borrowDate.getDay()];
      dayCount.set(dayName, (dayCount.get(dayName) || 0) + 1);
    });

    let maxDay = 'Monday';
    let maxCount = 0;
    dayCount.forEach((count, day) => {
      if (count > maxCount) {
        maxCount = count;
        maxDay = day;
      }
    });

    return maxDay;
  });

  returnRate = computed(() => {
    const totalLoans = this.lendingService.allLoans().length;
    if (totalLoans === 0) return 100;

    const returnedLoans = this.lendingService.allLoans().filter(loan => loan.status === 'returned');
    return Math.round((returnedLoans.length / totalLoans) * 100);
  });

  getPercentage(value: number, max: number): number {
    return max > 0 ? (value / max) * 100 : 0;
  }

  getDaysOverdue(dueDate: Date): number {
    const today = new Date();
    const timeDiff = today.getTime() - dueDate.getTime();
    return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  }

  refreshReports(): void {
    this.lendingService.updateLoanStatus();
    this.lastUpdated = new Date();
  }
}
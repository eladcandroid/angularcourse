import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { MembersService } from '../services/members.service';
import { Member, BorrowingHistory } from '../models/member.model';
import { DateFormatPipe } from '../../../shared/pipes/date-format.pipe';

@Component({
  selector: 'app-member-details',
  template: `
    @if (member(); as member) {
      <div class="member-details-container">
        <div class="header">
          <button (click)="goBack()" class="btn btn-secondary">← Back to Members</button>
          <div class="actions">
            <a [routerLink]="['/members/edit', member.id]" class="btn btn-primary">Edit Member</a>
            <button (click)="toggleMemberStatus(member.id)" class="btn btn-outline">
              {{ member.active ? 'Deactivate' : 'Activate' }}
            </button>
          </div>
        </div>

        <div class="member-card">
          <div class="member-header">
            <h1>{{ member.firstName }} {{ member.lastName }}</h1>
            <span class="status-badge" [class.active]="member.active">
              {{ member.active ? 'Active Member' : 'Inactive Member' }}
            </span>
          </div>

          <div class="member-info">
            <div class="info-section">
              <h3>Contact Information</h3>
              <div class="info-grid">
                <div class="info-item">
                  <label>Email:</label>
                  <span>{{ member.email }}</span>
                </div>
                <div class="info-item">
                  <label>Phone:</label>
                  <span>{{ member.phone }}</span>
                </div>
                <div class="info-item">
                  <label>Join Date:</label>
                  <span>{{ member.joinDate | dateFormat:'long' }}</span>
                </div>
                @if (member.address) {
                  <div class="info-item full-width">
                    <label>Address:</label>
                    <span>{{ member.address }}</span>
                  </div>
                }
              </div>
            </div>

            <div class="info-section">
              <h3>Borrowing History</h3>
              @if (borrowingHistory().length > 0) {
                <div class="history-table">
                  <div class="table-header">
                    <div>Book Title</div>
                    <div>Borrow Date</div>
                    <div>Due Date</div>
                    <div>Return Date</div>
                    <div>Status</div>
                  </div>
                  @for (record of borrowingHistory(); track record.id) {
                    <div class="table-row" [class]="record.status">
                      <div class="book-title">{{ record.bookTitle }}</div>
                      <div>{{ record.borrowDate | dateFormat:'short' }}</div>
                      <div>{{ record.dueDate | dateFormat:'short' }}</div>
                      <div>
                        @if (record.returnDate) {
                          {{ record.returnDate | dateFormat:'short' }}
                        } @else {
                          -
                        }
                      </div>
                      <div>
                        <span class="status-tag" [class]="record.status">
                          {{ record.status | titlecase }}
                        </span>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="no-history">
                  <p>No borrowing history found for this member.</p>
                </div>
              }
            </div>

            <div class="info-section">
              <h3>Statistics</h3>
              <div class="stats-grid">
                <div class="stat-item">
                  <span class="stat-number">{{ totalBorrows() }}</span>
                  <span class="stat-label">Total Borrows</span>
                </div>
                <div class="stat-item">
                  <span class="stat-number">{{ currentBorrows() }}</span>
                  <span class="stat-label">Current Borrows</span>
                </div>
                <div class="stat-item">
                  <span class="stat-number">{{ overdueBorrows() }}</span>
                  <span class="stat-label">Overdue Books</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    } @else {
      <div class="error-container">
        <h2>Member Not Found</h2>
        <p>The requested member could not be found.</p>
        <button (click)="goBack()" class="btn btn-primary">Back to Members</button>
      </div>
    }
  `,
  styles: [`
    .member-details-container {
      padding: 20px;
      max-width: 1000px;
      margin: 0 auto;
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
    }

    .member-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      overflow: hidden;
    }

    .member-header {
      background: linear-gradient(135deg, #007bff, #0056b3);
      color: white;
      padding: 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .member-header h1 {
      margin: 0;
      font-size: 2rem;
    }

    .status-badge {
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: bold;
      background: rgba(255,255,255,0.2);
      border: 2px solid rgba(255,255,255,0.3);
    }

    .status-badge.active {
      background: rgba(40,167,69,0.2);
      border-color: rgba(40,167,69,0.3);
    }

    .member-info {
      padding: 30px;
    }

    .info-section {
      margin-bottom: 40px;
    }

    .info-section h3 {
      color: #333;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #eee;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
    }

    .info-item.full-width {
      grid-column: 1 / -1;
    }

    .info-item label {
      font-weight: bold;
      color: #666;
      margin-bottom: 5px;
    }

    .info-item span {
      color: #333;
    }

    .history-table {
      border: 1px solid #ddd;
      border-radius: 8px;
      overflow: hidden;
    }

    .table-header {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
      background: #f8f9fa;
      padding: 15px;
      font-weight: bold;
      color: #333;
      border-bottom: 1px solid #ddd;
    }

    .table-row {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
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

    .book-title {
      font-weight: 500;
    }

    .status-tag {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .status-tag.borrowed {
      background: #fff3cd;
      color: #856404;
    }

    .status-tag.returned {
      background: #d4edda;
      color: #155724;
    }

    .status-tag.overdue {
      background: #f8d7da;
      color: #721c24;
    }

    .no-history {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 20px;
    }

    .stat-item {
      text-align: center;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .stat-number {
      display: block;
      font-size: 2rem;
      font-weight: bold;
      color: #007bff;
      margin-bottom: 5px;
    }

    .stat-label {
      color: #666;
      font-size: 14px;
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

    .btn-outline {
      background: white;
      color: #007bff;
      border: 1px solid #007bff;
    }

    .btn-outline:hover {
      background: #007bff;
      color: white;
    }

    .error-container {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    @media (max-width: 768px) {
      .table-header,
      .table-row {
        grid-template-columns: 1fr;
        gap: 10px;
      }

      .table-header > div:not(:first-child),
      .table-row > div:not(:first-child) {
        font-size: 14px;
      }
    }
  `],
  imports: [CommonModule, RouterModule, DateFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MemberDetailsComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private membersService = inject(MembersService);

  private memberId = signal<number | null>(null);

  member = computed(() => {
    const id = this.memberId();
    return id ? this.membersService.getMemberById(id) : null;
  });

  borrowingHistory = computed(() => {
    const id = this.memberId();
    return id ? this.membersService.getMemberBorrowingHistory(id) : [];
  });

  totalBorrows = computed(() => this.borrowingHistory().length);

  currentBorrows = computed(() =>
    this.borrowingHistory().filter(record => record.status === 'borrowed').length
  );

  overdueBorrows = computed(() => {
    const today = new Date();
    return this.borrowingHistory().filter(record =>
      record.status === 'borrowed' && record.dueDate < today
    ).length;
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.memberId.set(parseInt(id, 10));
    }
  }

  goBack(): void {
    this.router.navigate(['/members']);
  }

  toggleMemberStatus(id: number): void {
    this.membersService.toggleMemberStatus(id);
  }
}
import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { MembersService } from '../services/members.service';
import { Member } from '../models/member.model';
import { SearchComponent } from '../../../shared/components/search.component';
import { DateFormatPipe } from '../../../shared/pipes/date-format.pipe';
import { TextHighlightDirective } from '../../../shared/directives/text-highlight.directive';

@Component({
  selector: 'app-member-list',
  template: `
    <div class="member-list-container">
      <div class="header">
        <h2>Members Management</h2>
        <div class="actions">
          <app-search
            placeholder="Search members..."
            [searchTerm]="searchTerm()"
            (searchChange)="onSearchChange($event)"
          />
          <a routerLink="/members/add" class="btn btn-primary">Add Member</a>
        </div>
      </div>

      <div class="filter-tabs">
        <button
          class="tab-button"
          [class.active]="activeFilter() === 'all'"
          (click)="setFilter('all')"
        >
          All Members ({{ filteredMembers().length }})
        </button>
        <button
          class="tab-button"
          [class.active]="activeFilter() === 'active'"
          (click)="setFilter('active')"
        >
          Active ({{ activeMembers().length }})
        </button>
        <button
          class="tab-button"
          [class.active]="activeFilter() === 'inactive'"
          (click)="setFilter('inactive')"
        >
          Inactive ({{ inactiveMembers().length }})
        </button>
      </div>

      <div class="member-grid">
        @for (member of displayedMembers(); track member.id) {
          <div class="member-card" [class.inactive]="!member.active">
            <div class="member-header">
              <h3 [appTextHighlight]="searchTerm()">
                {{ member.firstName }} {{ member.lastName }}
              </h3>
              <span class="status-badge" [class.active]="member.active">
                {{ member.active ? 'Active' : 'Inactive' }}
              </span>
            </div>
            <div class="member-info">
              <p class="email" [appTextHighlight]="searchTerm()">
                <strong>Email:</strong> {{ member.email }}
              </p>
              <p class="phone" [appTextHighlight]="searchTerm()">
                <strong>Phone:</strong> {{ member.phone }}
              </p>
              <p class="join-date">
                <strong>Joined:</strong> {{ member.joinDate | dateFormat:'long' }}
              </p>
              @if (member.address) {
                <p class="address" [appTextHighlight]="searchTerm()">
                  <strong>Address:</strong> {{ member.address }}
                </p>
              }
            </div>
            <div class="actions">
              <a [routerLink]="['/members', member.id]" class="btn btn-info">View Details</a>
              <a [routerLink]="['/members/edit', member.id]" class="btn btn-secondary">Edit</a>
              <button (click)="toggleMemberStatus(member.id)" class="btn btn-outline">
                {{ member.active ? 'Deactivate' : 'Activate' }}
              </button>
              <button (click)="deleteMember(member.id)" class="btn btn-danger">Delete</button>
            </div>
          </div>
        } @empty {
          <div class="no-members">
            <p>No members found.</p>
            <a routerLink="/members/add" class="btn btn-primary">Add your first member</a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .member-list-container {
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .actions {
      display: flex;
      gap: 15px;
      align-items: center;
    }

    .filter-tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 30px;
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

    .member-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }

    .member-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      transition: transform 0.2s;
    }

    .member-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.15);
    }

    .member-card.inactive {
      opacity: 0.7;
      border-color: #ffc107;
    }

    .member-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 15px;
    }

    .member-header h3 {
      margin: 0;
      color: #333;
      flex: 1;
      margin-right: 10px;
    }

    .status-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      background: #dc3545;
      color: white;
    }

    .status-badge.active {
      background: #28a745;
    }

    .member-info p {
      margin: 8px 0;
      font-size: 14px;
      color: #555;
    }

    .email, .phone, .address {
      word-break: break-word;
    }

    .actions {
      display: flex;
      gap: 8px;
      margin-top: 15px;
      flex-wrap: wrap;
    }

    .btn {
      padding: 6px 12px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      font-size: 12px;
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

    .btn-info {
      background: #17a2b8;
      color: white;
    }

    .btn-info:hover {
      background: #138496;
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

    .btn-danger {
      background: #dc3545;
      color: white;
    }

    .btn-danger:hover {
      background: #c82333;
    }

    .no-members {
      grid-column: 1 / -1;
      text-align: center;
      padding: 40px;
      color: #666;
    }

    :global(.highlight) {
      background-color: yellow;
      font-weight: bold;
    }
  `],
  imports: [CommonModule, RouterModule, SearchComponent, DateFormatPipe, TextHighlightDirective],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MemberListComponent {
  private membersService = inject(MembersService);

  searchTerm = signal<string>('');
  activeFilter = signal<'all' | 'active' | 'inactive'>('all');

  members = this.membersService.allMembers;

  filteredMembers = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.members();

    return this.members().filter(member =>
      member.firstName.toLowerCase().includes(term) ||
      member.lastName.toLowerCase().includes(term) ||
      member.email.toLowerCase().includes(term) ||
      member.phone.includes(term) ||
      (member.address && member.address.toLowerCase().includes(term))
    );
  });

  activeMembers = computed(() =>
    this.filteredMembers().filter(member => member.active)
  );

  inactiveMembers = computed(() =>
    this.filteredMembers().filter(member => !member.active)
  );

  displayedMembers = computed(() => {
    const filter = this.activeFilter();
    switch (filter) {
      case 'active':
        return this.activeMembers();
      case 'inactive':
        return this.inactiveMembers();
      default:
        return this.filteredMembers();
    }
  });

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
  }

  setFilter(filter: 'all' | 'active' | 'inactive'): void {
    this.activeFilter.set(filter);
  }

  toggleMemberStatus(id: number): void {
    this.membersService.toggleMemberStatus(id);
  }

  deleteMember(id: number): void {
    if (confirm('Are you sure you want to delete this member?')) {
      this.membersService.deleteMember(id);
    }
  }
}
import { Component, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { MembersService } from '../services/members.service';
import { MemberForm } from '../models/member.model';

@Component({
  selector: 'app-member-form',
  template: `
    <div class="member-form-container">
      <h2>{{ isEditMode() ? 'Edit Member' : 'Add New Member' }}</h2>

      <form [formGroup]="memberForm" (ngSubmit)="onSubmit()" class="member-form">
        <div class="form-row">
          <div class="form-group">
            <label for="firstName">First Name *</label>
            <input
              id="firstName"
              type="text"
              formControlName="firstName"
              class="form-control"
              [class.error]="isFieldInvalid('firstName')"
            />
            @if (isFieldInvalid('firstName')) {
              <div class="error-message">First name is required</div>
            }
          </div>

          <div class="form-group">
            <label for="lastName">Last Name *</label>
            <input
              id="lastName"
              type="text"
              formControlName="lastName"
              class="form-control"
              [class.error]="isFieldInvalid('lastName')"
            />
            @if (isFieldInvalid('lastName')) {
              <div class="error-message">Last name is required</div>
            }
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="email">Email *</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              class="form-control"
              [class.error]="isFieldInvalid('email')"
            />
            @if (isFieldInvalid('email')) {
              <div class="error-message">
                @if (memberForm.get('email')?.errors?.['required']) {
                  Email is required
                } @else if (memberForm.get('email')?.errors?.['email']) {
                  Please enter a valid email address
                }
              </div>
            }
          </div>

          <div class="form-group">
            <label for="phone">Phone *</label>
            <input
              id="phone"
              type="tel"
              formControlName="phone"
              class="form-control"
              [class.error]="isFieldInvalid('phone')"
              placeholder="555-0123"
            />
            @if (isFieldInvalid('phone')) {
              <div class="error-message">Phone number is required</div>
            }
          </div>
        </div>

        <div class="form-group">
          <label for="joinDate">Join Date *</label>
          <input
            id="joinDate"
            type="date"
            formControlName="joinDate"
            class="form-control"
            [class.error]="isFieldInvalid('joinDate')"
          />
          @if (isFieldInvalid('joinDate')) {
            <div class="error-message">Join date is required</div>
          }
        </div>

        <div class="form-group">
          <label for="address">Address</label>
          <textarea
            id="address"
            formControlName="address"
            class="form-control"
            rows="3"
            placeholder="Optional address"
          ></textarea>
        </div>

        <div class="form-actions">
          <button
            type="submit"
            class="btn btn-primary"
            [disabled]="memberForm.invalid || isSubmitting()"
          >
            @if (isSubmitting()) {
              Saving...
            } @else {
              {{ isEditMode() ? 'Update Member' : 'Add Member' }}
            }
          </button>
          <button type="button" class="btn btn-secondary" (click)="goBack()">
            Cancel
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .member-form-container {
      max-width: 700px;
      margin: 0 auto;
      padding: 20px;
    }

    .member-form {
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
      color: #333;
    }

    .form-control {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 16px;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
    }

    .form-control.error {
      border-color: #dc3545;
    }

    .error-message {
      color: #dc3545;
      font-size: 14px;
      margin-top: 5px;
    }

    textarea.form-control {
      resize: vertical;
      min-height: 80px;
    }

    .form-actions {
      display: flex;
      gap: 15px;
      margin-top: 30px;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      transition: background-color 0.2s;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-primary {
      background: #007bff;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #0056b3;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background: #545b62;
    }

    h2 {
      color: #333;
      margin-bottom: 30px;
    }

    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
        gap: 0;
      }
    }
  `],
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MemberFormComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private membersService = inject(MembersService);

  private memberId = signal<number | null>(null);
  protected isSubmitting = signal<boolean>(false);

  isEditMode = computed(() => this.memberId() !== null);

  memberForm: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    joinDate: ['', Validators.required],
    address: ['']
  });

  constructor() {
    effect(() => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        const memberId = parseInt(id, 10);
        this.memberId.set(memberId);
        this.loadMember(memberId);
      } else {
        // Set default join date to today for new members
        const today = new Date().toISOString().split('T')[0];
        this.memberForm.patchValue({ joinDate: today });
      }
    });
  }

  private loadMember(id: number): void {
    const member = this.membersService.getMemberById(id);
    if (member) {
      this.memberForm.patchValue({
        firstName: member.firstName,
        lastName: member.lastName,
        email: member.email,
        phone: member.phone,
        joinDate: member.joinDate.toISOString().split('T')[0],
        address: member.address || ''
      });
    } else {
      this.router.navigate(['/members']);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.memberForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.memberForm.valid) {
      this.isSubmitting.set(true);

      const formValue: MemberForm = this.memberForm.value;

      setTimeout(() => {
        try {
          if (this.isEditMode()) {
            this.membersService.updateMember(this.memberId()!, formValue);
          } else {
            this.membersService.addMember(formValue);
          }
          this.router.navigate(['/members']);
        } catch (error) {
          console.error('Error saving member:', error);
        } finally {
          this.isSubmitting.set(false);
        }
      }, 500);
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.memberForm.controls).forEach(key => {
      const control = this.memberForm.get(key);
      control?.markAsTouched();
    });
  }

  goBack(): void {
    this.router.navigate(['/members']);
  }
}
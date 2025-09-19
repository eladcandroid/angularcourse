import { Injectable, signal } from '@angular/core';
import { Observable, forkJoin, of, from, firstValueFrom } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { inject } from '@angular/core';
import {
  NotificationProvider,
  BulkNotification,
  NotificationResult,
  NotificationTemplate,
  NotificationPreferences
} from '../notification.model';
import { EmailProviderService } from '../providers/email-provider.service';
import { SmsProviderService } from '../providers/sms-provider.service';
import { PushProviderService } from '../providers/push-provider.service';
import { InAppProviderService } from '../providers/in-app-provider.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationServiceLocatorService {
  private providers = signal<Map<string, NotificationProvider>>(new Map());
  private userPreferences = signal<Map<string, NotificationPreferences>>(new Map());
  private templates = signal<Map<string, NotificationTemplate>>(new Map());

  private emailProvider = inject(EmailProviderService);
  private smsProvider = inject(SmsProviderService);
  private pushProvider = inject(PushProviderService);
  private inAppProvider = inject(InAppProviderService);

  constructor() {
    this.initializeProviders();
    this.initializeTemplates();
  }

  registerProvider(type: string, provider: NotificationProvider): void {
    this.providers.update(providers => {
      const newProviders = new Map(providers);
      newProviders.set(type, provider);
      return newProviders;
    });
    console.log(`📋 Notification provider registered: ${type}`);
  }

  sendNotification(
    type: string,
    recipient: string,
    template: string,
    data: any
  ): Observable<boolean> {
    const provider = this.providers().get(type);

    if (!provider) {
      console.error(`Provider not found: ${type}`);
      return of(false);
    }

    if (!provider.isEnabled) {
      console.warn(`Provider disabled: ${type}`);
      return of(false);
    }

    return from(provider.send(recipient, template, data)).pipe(
      catchError(error => {
        console.error(`Notification failed for ${type}:`, error);
        // Try fallback providers
        return this.tryFallbackProviders(type, recipient, template, data);
      })
    );
  }

  sendBulkNotifications(notifications: BulkNotification[]): Observable<NotificationResult[]> {
    const sendPromises = notifications.map(async (notification): Promise<NotificationResult> => {
      const { recipient, template, data, priority = 'normal' } = notification;

      // Determine preferred provider types based on user preferences
      const preferredTypes = this.getPreferredProviderTypes(recipient, priority);

      for (const type of preferredTypes) {
        try {
          const success = await firstValueFrom(
            this.sendNotification(type, recipient, template, data).pipe(
              catchError(() => of(false))
            )
          );

          if (success) {
            return {
              recipient,
              success: true,
              provider: type,
              timestamp: new Date()
            };
          }
        } catch (error) {
          continue; // Try next provider
        }
      }

      return {
        recipient,
        success: false,
        provider: 'none',
        error: 'All providers failed',
        timestamp: new Date()
      };
    });

    return from(Promise.all(sendPromises));
  }

  getAvailableProviders(): string[] {
    return Array.from(this.providers().keys()).filter(type => {
      const provider = this.providers().get(type);
      return provider?.isEnabled ?? false;
    });
  }

  setUserNotificationPreferences(userId: string, preferences: NotificationPreferences): void {
    this.userPreferences.update(prefs => {
      const newPrefs = new Map(prefs);
      newPrefs.set(userId, preferences);
      return newPrefs;
    });

    // Save to localStorage for persistence
    localStorage.setItem(`notification-prefs-${userId}`, JSON.stringify(preferences));
  }

  getUserNotificationPreferences(userId: string): NotificationPreferences | null {
    let preferences = this.userPreferences().get(userId);

    if (!preferences) {
      // Try to load from localStorage
      const saved = localStorage.getItem(`notification-prefs-${userId}`);
      if (saved) {
        try {
          preferences = JSON.parse(saved);
          this.userPreferences.update(prefs => {
            const newPrefs = new Map(prefs);
            newPrefs.set(userId, preferences!);
            return newPrefs;
          });
        } catch (error) {
          console.warn('Failed to load notification preferences:', error);
        }
      }
    }

    return preferences || null;
  }

  // Template Management
  registerTemplate(template: NotificationTemplate): void {
    this.templates.update(templates => {
      const newTemplates = new Map(templates);
      newTemplates.set(template.id, template);
      return newTemplates;
    });
  }

  getTemplate(templateId: string): NotificationTemplate | null {
    return this.templates().get(templateId) || null;
  }

  // Provider Management
  enableProvider(type: string): void {
    const provider = this.providers().get(type);
    if (provider) {
      provider.isEnabled = true;
      console.log(`✅ Provider enabled: ${type}`);
    }
  }

  disableProvider(type: string): void {
    const provider = this.providers().get(type);
    if (provider) {
      provider.isEnabled = false;
      console.log(`❌ Provider disabled: ${type}`);
    }
  }

  getProviderStatus(): { [key: string]: boolean } {
    const status: { [key: string]: boolean } = {};
    this.providers().forEach((provider, type) => {
      status[type] = provider.isEnabled;
    });
    return status;
  }

  // Private Methods
  private initializeProviders(): void {
    this.registerProvider('email', this.emailProvider);
    this.registerProvider('sms', this.smsProvider);
    this.registerProvider('push', this.pushProvider);
    this.registerProvider('inApp', this.inAppProvider);
  }

  private initializeTemplates(): void {
    const defaultTemplates: NotificationTemplate[] = [
      {
        id: 'book-due-reminder',
        subject: 'Book Due Reminder',
        body: 'Dear {{memberName}}, your book "{{bookTitle}}" is due on {{dueDate}}. You have {{daysUntilDue}} days to return it.',
        type: 'email',
        variables: ['memberName', 'bookTitle', 'dueDate', 'daysUntilDue']
      },
      {
        id: 'book-overdue',
        subject: 'Overdue Book Notice',
        body: 'Dear {{memberName}}, your book "{{bookTitle}}" is overdue by {{daysPastDue}} days. Please return it to avoid additional fines.',
        type: 'email',
        variables: ['memberName', 'bookTitle', 'daysPastDue']
      },
      {
        id: 'book-loan-confirmation',
        subject: 'Book Loan Confirmation',
        body: 'Dear {{memberName}}, you have successfully borrowed "{{bookTitle}}". Please return it by {{dueDate}}. Loan ID: {{loanId}}.',
        type: 'email',
        variables: ['memberName', 'bookTitle', 'dueDate', 'loanId']
      },
      {
        id: 'book-return-confirmation',
        subject: 'Book Return Confirmation',
        body: 'Dear {{memberName}}, thank you for returning "{{bookTitle}}" on {{returnDate}}. Loan ID: {{loanId}}.',
        type: 'email',
        variables: ['memberName', 'bookTitle', 'returnDate', 'loanId']
      },
      {
        id: 'book-renewal-confirmation',
        subject: 'Book Renewal Confirmation',
        body: 'Dear {{memberName}}, you have successfully renewed "{{bookTitle}}". New due date: {{newDueDate}}. This is renewal #{{renewalCount}}.',
        type: 'email',
        variables: ['memberName', 'bookTitle', 'newDueDate', 'renewalCount']
      },
      {
        id: 'reservation-ready',
        subject: 'Reserved Book Available',
        body: 'Good news! "{{bookTitle}}" is now available for pickup.',
        type: 'push',
        variables: ['bookTitle']
      },
      {
        id: 'reservation-confirmed',
        subject: 'Reservation Confirmed',
        body: 'Dear {{memberName}}, your reservation for "{{bookTitle}}" has been confirmed. Confirmation number: {{confirmationNumber}}.',
        type: 'email',
        variables: ['memberName', 'bookTitle', 'confirmationNumber']
      }
    ];

    defaultTemplates.forEach(template => this.registerTemplate(template));
  }

  private getPreferredProviderTypes(recipient: string, priority: string): string[] {
    // Extract user ID from recipient (simplified - in real app, this would be more sophisticated)
    const userId = this.extractUserIdFromRecipient(recipient);
    const preferences = this.getUserNotificationPreferences(userId);

    const types: string[] = [];

    // Add providers based on preferences and priority
    if (priority === 'urgent') {
      if (preferences?.sms) types.push('sms');
      if (preferences?.push) types.push('push');
      if (preferences?.email) types.push('email');
      if (preferences?.inApp) types.push('inApp');
    } else {
      if (preferences?.email) types.push('email');
      if (preferences?.push) types.push('push');
      if (preferences?.inApp) types.push('inApp');
      if (preferences?.sms) types.push('sms');
    }

    // Filter only available providers
    return types.filter(type => this.providers().has(type));
  }

  private extractUserIdFromRecipient(recipient: string): string {
    // Simplified extraction - in real app, this would map email/phone to user ID
    if (recipient.includes('@')) {
      return recipient.split('@')[0];
    }
    return recipient;
  }

  private tryFallbackProviders(
    failedType: string,
    recipient: string,
    template: string,
    data: any
  ): Observable<boolean> {
    const availableTypes = this.getAvailableProviders().filter(type => type !== failedType);

    if (availableTypes.length === 0) {
      return of(false);
    }

    // Try the first available fallback provider
    const fallbackType = availableTypes[0];
    return this.sendNotification(fallbackType, recipient, template, data);
  }
}
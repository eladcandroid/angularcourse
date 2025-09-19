import { Injectable, signal } from '@angular/core';
import { NotificationProvider } from '../notification.model';

export interface InAppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class InAppProviderService implements NotificationProvider {
  type = 'inApp';
  priority = 4;
  isEnabled = true;

  private notifications = signal<InAppNotification[]>([]);

  async send(recipient: string, template: string, data: any): Promise<boolean> {
    if (!this.validateRecipient(recipient)) {
      throw new Error('Invalid user ID');
    }

    try {
      const notification: InAppNotification = {
        id: this.generateId(),
        userId: recipient,
        title: data.title || 'Library Notification',
        message: data.message || template,
        type: data.type || 'info',
        timestamp: new Date(),
        read: false
      };

      this.notifications.update(notifications => [...notifications, notification]);

      console.log(`🔕 In-app notification created for user: ${recipient}`);
      console.log(`Notification:`, notification);

      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 100));

      return true; // In-app notifications rarely fail
    } catch (error) {
      console.error('In-app provider error:', error);
      return false;
    }
  }

  validateRecipient(recipient: string): boolean {
    // User ID validation (numeric or alphanumeric)
    return /^[a-zA-Z0-9]+$/.test(recipient) && recipient.length > 0;
  }

  getNotifications(userId: string): InAppNotification[] {
    return this.notifications().filter(n => n.userId === userId);
  }

  getUnreadCount(userId: string): number {
    return this.notifications().filter(n => n.userId === userId && !n.read).length;
  }

  markAsRead(notificationId: string): void {
    this.notifications.update(notifications =>
      notifications.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      )
    );
  }

  markAllAsRead(userId: string): void {
    this.notifications.update(notifications =>
      notifications.map(n =>
        n.userId === userId ? { ...n, read: true } : n
      )
    );
  }

  deleteNotification(notificationId: string): void {
    this.notifications.update(notifications =>
      notifications.filter(n => n.id !== notificationId)
    );
  }

  clearAllNotifications(userId: string): void {
    this.notifications.update(notifications =>
      notifications.filter(n => n.userId !== userId)
    );
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
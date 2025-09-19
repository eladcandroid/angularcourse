import { Injectable } from '@angular/core';
import { NotificationProvider } from '../notification.model';

@Injectable({
  providedIn: 'root'
})
export class PushProviderService implements NotificationProvider {
  type = 'push';
  priority = 3;
  isEnabled = true;

  async send(recipient: string, template: string, data: any): Promise<boolean> {
    if (!this.validateRecipient(recipient)) {
      throw new Error('Invalid device token');
    }

    try {
      // Simulate push notification
      console.log(`🔔 Push notification sent to: ${recipient}`);
      console.log(`Template: ${template}`);
      console.log(`Data:`, data);

      // Check if browser supports notifications
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(data.title || 'Library Notification', {
          body: data.message || template,
          icon: '/assets/library-icon.png'
        });
      }

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 200));

      // Simulate 85% success rate
      return Math.random() > 0.15;
    } catch (error) {
      console.error('Push provider error:', error);
      return false;
    }
  }

  validateRecipient(recipient: string): boolean {
    // Simple device token validation (usually longer alphanumeric strings)
    return recipient.length > 10 && /^[a-zA-Z0-9_-]+$/.test(recipient);
  }

  async requestPermission(): Promise<boolean> {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }
}
import { Injectable } from '@angular/core';
import { NotificationProvider } from '../notification.model';

@Injectable({
  providedIn: 'root'
})
export class SmsProviderService implements NotificationProvider {
  type = 'sms';
  priority = 2;
  isEnabled = true;

  async send(recipient: string, template: string, data: any): Promise<boolean> {
    if (!this.validateRecipient(recipient)) {
      throw new Error('Invalid phone number');
    }

    try {
      // Simulate SMS sending
      console.log(`📱 SMS sent to: ${recipient}`);
      console.log(`Template: ${template}`);
      console.log(`Data:`, data);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));

      // Simulate 90% success rate
      return Math.random() > 0.1;
    } catch (error) {
      console.error('SMS provider error:', error);
      return false;
    }
  }

  validateRecipient(recipient: string): boolean {
    // Simple phone number validation
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(recipient);
  }
}
import { Injectable } from '@angular/core';
import { NotificationProvider } from '../notification.model';

@Injectable({
  providedIn: 'root'
})
export class EmailProviderService implements NotificationProvider {
  type = 'email';
  priority = 1;
  isEnabled = true;

  async send(recipient: string, template: string, data: any): Promise<boolean> {
    if (!this.validateRecipient(recipient)) {
      throw new Error('Invalid email address');
    }

    try {
      // Simulate email sending
      console.log(`📧 Email sent to: ${recipient}`);
      console.log(`Template: ${template}`);
      console.log(`Data:`, data);

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Simulate 95% success rate
      return Math.random() > 0.05;
    } catch (error) {
      console.error('Email provider error:', error);
      return false;
    }
  }

  validateRecipient(recipient: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(recipient);
  }

  private formatTemplate(template: string, data: any): string {
    let formatted = template;
    Object.keys(data).forEach(key => {
      const placeholder = `{{${key}}}`;
      formatted = formatted.replace(new RegExp(placeholder, 'g'), data[key]);
    });
    return formatted;
  }
}
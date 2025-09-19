export interface NotificationProvider {
  type: string;
  priority: number;
  isEnabled: boolean;
  send(recipient: string, template: string, data: any): Promise<boolean>;
  validateRecipient(recipient: string): boolean;
}

export interface BulkNotification {
  recipient: string;
  template: string;
  data: any;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
}

export interface NotificationResult {
  recipient: string;
  success: boolean;
  provider: string;
  error?: string;
  timestamp: Date;
}

export interface NotificationTemplate {
  id: string;
  subject: string;
  body: string;
  type: 'email' | 'sms' | 'push' | 'inApp';
  variables: string[];
}

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
  push: boolean;
  inApp: boolean;
  reminderDays: number[];
  quietHours?: {
    start: string;
    end: string;
  };
}
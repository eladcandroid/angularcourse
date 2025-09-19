export interface LibrarySettings {
  openingHours: OpeningHours;
  fineRate: number;
  maxLoanPeriod: number;
  maxRenewals: number;
  theme: Theme;
  language: string;
  notifications: NotificationPreferences;
}

export interface OpeningHours {
  monday: DayHours;
  tuesday: DayHours;
  wednesday: DayHours;
  thursday: DayHours;
  friday: DayHours;
  saturday: DayHours;
  sunday: DayHours;
}

export interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

export type Theme = 'light' | 'dark' | 'auto';

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
  push: boolean;
  inApp: boolean;
  reminderDays: number[];
}

export interface UserSession {
  userId: number;
  username: string;
  role: string;
  loginTime: Date;
  lastActivity: Date;
  permissions: string[];
}
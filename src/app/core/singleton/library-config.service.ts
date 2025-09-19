import { Injectable, signal, computed } from '@angular/core';
import {
  LibrarySettings,
  OpeningHours,
  Theme,
  NotificationPreferences,
  UserSession,
  DayHours
} from './library-config.model';

@Injectable({
  providedIn: 'root'
})
export class LibraryConfigService {
  private static instance: LibraryConfigService;
  private initialized = signal(false);

  private settings = signal<LibrarySettings>({
    openingHours: {
      monday: { open: '09:00', close: '18:00', closed: false },
      tuesday: { open: '09:00', close: '18:00', closed: false },
      wednesday: { open: '09:00', close: '18:00', closed: false },
      thursday: { open: '09:00', close: '20:00', closed: false },
      friday: { open: '09:00', close: '18:00', closed: false },
      saturday: { open: '10:00', close: '16:00', closed: false },
      sunday: { open: '12:00', close: '16:00', closed: false }
    },
    fineRate: 0.50, // $0.50 per day
    maxLoanPeriod: 14, // 14 days
    maxRenewals: 2,
    theme: 'light',
    language: 'en',
    notifications: {
      email: true,
      sms: false,
      push: true,
      inApp: true,
      reminderDays: [3, 1] // Remind 3 days and 1 day before due
    }
  });

  private userSession = signal<UserSession | null>(null);
  private cacheData = signal<Map<string, any>>(new Map());

  // Computed properties
  currentTheme = computed(() => this.settings().theme);
  isLibraryOpen = computed(() => this.checkLibraryOpen());
  currentLanguage = computed(() => this.settings().language);

  constructor() {
    // Singleton pattern implementation
    if (LibraryConfigService.instance) {
      return LibraryConfigService.instance;
    }

    LibraryConfigService.instance = this;
    this.loadSettings();
    this.initialized.set(true);
  }

  static getInstance(): LibraryConfigService {
    if (!LibraryConfigService.instance) {
      LibraryConfigService.instance = new LibraryConfigService();
    }
    return LibraryConfigService.instance;
  }

  getLibrarySettings(): LibrarySettings {
    return this.settings();
  }

  updateOpeningHours(hours: OpeningHours): void {
    this.settings.update(settings => ({
      ...settings,
      openingHours: hours
    }));
    this.saveSettings();
  }

  getFineRate(): number {
    return this.settings().fineRate;
  }

  setFineRate(rate: number): void {
    this.settings.update(settings => ({
      ...settings,
      fineRate: rate
    }));
    this.saveSettings();
  }

  getMaxLoanPeriod(): number {
    return this.settings().maxLoanPeriod;
  }

  setMaxLoanPeriod(days: number): void {
    this.settings.update(settings => ({
      ...settings,
      maxLoanPeriod: days
    }));
    this.saveSettings();
  }

  getCurrentTheme(): Theme {
    return this.settings().theme;
  }

  setTheme(theme: Theme): void {
    this.settings.update(settings => ({
      ...settings,
      theme
    }));
    this.applyTheme(theme);
    this.saveSettings();
  }

  getLanguage(): string {
    return this.settings().language;
  }

  setLanguage(language: string): void {
    this.settings.update(settings => ({
      ...settings,
      language
    }));
    this.saveSettings();
  }

  getNotificationPreferences(): NotificationPreferences {
    return this.settings().notifications;
  }

  setNotificationPreferences(preferences: NotificationPreferences): void {
    this.settings.update(settings => ({
      ...settings,
      notifications: preferences
    }));
    this.saveSettings();
  }

  // User Session Management
  setUserSession(session: UserSession): void {
    this.userSession.set(session);
    this.saveToCache('userSession', session);
  }

  getUserSession(): UserSession | null {
    return this.userSession();
  }

  clearUserSession(): void {
    this.userSession.set(null);
    this.removeFromCache('userSession');
  }

  updateLastActivity(): void {
    const session = this.userSession();
    if (session) {
      this.userSession.update(s => s ? {
        ...s,
        lastActivity: new Date()
      } : null);
    }
  }

  // Cache Management
  saveToCache(key: string, data: any): void {
    this.cacheData.update(cache => {
      const newCache = new Map(cache);
      newCache.set(key, {
        data,
        timestamp: Date.now(),
        expiry: Date.now() + (30 * 60 * 1000) // 30 minutes default
      });
      return newCache;
    });
  }

  getFromCache<T>(key: string): T | null {
    const cached = this.cacheData().get(key);
    if (cached && cached.expiry > Date.now()) {
      return cached.data;
    }
    return null;
  }

  removeFromCache(key: string): void {
    this.cacheData.update(cache => {
      const newCache = new Map(cache);
      newCache.delete(key);
      return newCache;
    });
  }

  clearAllCaches(): void {
    this.cacheData.set(new Map());
  }

  clearExpiredCaches(): void {
    const now = Date.now();
    this.cacheData.update(cache => {
      const newCache = new Map();
      cache.forEach((value, key) => {
        if (value.expiry > now) {
          newCache.set(key, value);
        }
      });
      return newCache;
    });
  }

  // Business Logic
  calculateFine(daysOverdue: number): number {
    return daysOverdue * this.getFineRate();
  }

  isValidLoanPeriod(days: number): boolean {
    return days <= this.getMaxLoanPeriod();
  }

  getLibraryHours(day: keyof OpeningHours): DayHours {
    return this.settings().openingHours[day];
  }

  // Private Methods
  private checkLibraryOpen(): boolean {
    const now = new Date();
    const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()] as keyof OpeningHours;
    const dayHours = this.getLibraryHours(dayName);

    if (dayHours.closed) {
      return false;
    }

    const currentTime = now.toTimeString().slice(0, 5);
    return currentTime >= dayHours.open && currentTime <= dayHours.close;
  }

  private applyTheme(theme: Theme): void {
    const body = document.body;
    body.classList.remove('light-theme', 'dark-theme');

    if (theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      body.classList.add(prefersDark ? 'dark-theme' : 'light-theme');
    } else {
      body.classList.add(`${theme}-theme`);
    }
  }

  private loadSettings(): void {
    // In a real app, this would load from localStorage or API
    const saved = localStorage.getItem('library-settings');
    if (saved) {
      try {
        const parsedSettings = JSON.parse(saved);
        this.settings.set({ ...this.settings(), ...parsedSettings });
      } catch (error) {
        console.warn('Failed to load saved settings:', error);
      }
    }

    // Apply current theme
    this.applyTheme(this.getCurrentTheme());

    // Load user session if exists
    const savedSession = localStorage.getItem('user-session');
    if (savedSession) {
      try {
        const parsedSession = JSON.parse(savedSession);
        this.userSession.set({
          ...parsedSession,
          loginTime: new Date(parsedSession.loginTime),
          lastActivity: new Date(parsedSession.lastActivity)
        });
      } catch (error) {
        console.warn('Failed to load saved session:', error);
      }
    }
  }

  private saveSettings(): void {
    // In a real app, this would save to API
    localStorage.setItem('library-settings', JSON.stringify(this.settings()));
  }
}
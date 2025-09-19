import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy } from '@angular/core';
import { inject } from '@angular/core';
import { BookFacadeService } from '../books/facade/book-facade.service';
import { LibraryConfigService } from '../../core/singleton/library-config.service';
import { NotificationServiceLocatorService } from '../../core/notifications/locator/notification-service-locator.service';

@Component({
  selector: 'app-design-patterns-demo',
  template: `
    <div class="demo-container">
      <h2>🎯 Design Patterns Demonstration</h2>

      <div class="pattern-demos">
        <!-- Facade Pattern Demo -->
        <div class="pattern-section">
          <h3>📚 Facade Pattern - Book Management</h3>
          <div class="demo-actions">
            <button (click)="demonstrateFacade()" class="btn btn-primary">
              Test Book Facade
            </button>
            <button (click)="demonstrateBookSearch()" class="btn btn-secondary">
              Search Books
            </button>
          </div>
          @if (facadeResult()) {
            <div class="result">
              <h4>Facade Result:</h4>
              <pre>{{ facadeResult() | json }}</pre>
            </div>
          }
        </div>

        <!-- Singleton Pattern Demo -->
        <div class="pattern-section">
          <h3>🔧 Singleton Pattern - Library Configuration</h3>
          <div class="demo-actions">
            <button (click)="demonstrateSingleton()" class="btn btn-primary">
              Test Singleton
            </button>
            <button (click)="toggleTheme()" class="btn btn-secondary">
              Toggle Theme
            </button>
          </div>
          @if (singletonResult()) {
            <div class="result">
              <h4>Singleton Result:</h4>
              <pre>{{ singletonResult() | json }}</pre>
            </div>
          }
        </div>

        <!-- Service Locator Pattern Demo -->
        <div class="pattern-section">
          <h3>📢 Service Locator - Notification System</h3>
          <div class="demo-actions">
            <button (click)="demonstrateNotifications()" class="btn btn-primary">
              Test Notifications
            </button>
            <button (click)="sendBulkNotifications()" class="btn btn-secondary">
              Bulk Notifications
            </button>
          </div>
          @if (notificationResult()) {
            <div class="result">
              <h4>Notification Result:</h4>
              <pre>{{ notificationResult() | json }}</pre>
            </div>
          }
        </div>

        <!-- Combined Demo -->
        <div class="pattern-section combined">
          <h3>🚀 Combined Pattern Demo</h3>
          <p>This demonstrates all three patterns working together:</p>
          <button (click)="demonstrateAllPatterns()" class="btn btn-success">
            Execute Complete Workflow
          </button>
          @if (combinedResult()) {
            <div class="result">
              <h4>Combined Workflow Result:</h4>
              <pre>{{ combinedResult() | json }}</pre>
            </div>
          }
        </div>
      </div>

      <div class="pattern-info">
        <h3>📖 Pattern Information</h3>
        <div class="info-grid">
          <div class="info-card">
            <h4>Facade Pattern</h4>
            <p>Provides a unified interface to a set of interfaces in a subsystem. The BookFacadeService combines BookService, InventoryService, and ReservationService.</p>
          </div>
          <div class="info-card">
            <h4>Singleton Pattern</h4>
            <p>Ensures a class has only one instance and provides global access to it. LibraryConfigService manages global application state.</p>
          </div>
          <div class="info-card">
            <h4>Service Locator Pattern</h4>
            <p>Provides a central registry for services and enables dynamic service discovery. NotificationServiceLocator manages multiple notification providers.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .demo-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .pattern-demos {
      display: grid;
      gap: 30px;
      margin-bottom: 40px;
    }

    .pattern-section {
      background: white;
      padding: 25px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      border-left: 4px solid #007bff;
    }

    .pattern-section.combined {
      border-left-color: #28a745;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    }

    .pattern-section h3 {
      margin: 0 0 15px 0;
      color: #333;
    }

    .demo-actions {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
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

    .btn-success {
      background: #28a745;
      color: white;
      font-size: 16px;
      padding: 12px 24px;
    }

    .btn-success:hover {
      background: #1e7e34;
    }

    .result {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 4px;
      border: 1px solid #dee2e6;
    }

    .result h4 {
      margin: 0 0 10px 0;
      color: #495057;
    }

    .result pre {
      background: #2d3748;
      color: #e2e8f0;
      padding: 15px;
      border-radius: 4px;
      overflow-x: auto;
      margin: 0;
      font-size: 12px;
      line-height: 1.4;
    }

    .pattern-info {
      background: white;
      padding: 25px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .pattern-info h3 {
      margin: 0 0 20px 0;
      color: #333;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
    }

    .info-card {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 4px;
      border-left: 3px solid #17a2b8;
    }

    .info-card h4 {
      margin: 0 0 10px 0;
      color: #17a2b8;
    }

    .info-card p {
      margin: 0;
      color: #666;
      line-height: 1.6;
    }
  `],
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DesignPatternsDemoComponent {
  private bookFacade = inject(BookFacadeService);
  private libraryConfig = inject(LibraryConfigService);
  private notificationLocator = inject(NotificationServiceLocatorService);

  facadeResult = signal<any>(null);
  singletonResult = signal<any>(null);
  notificationResult = signal<any>(null);
  combinedResult = signal<any>(null);

  async demonstrateFacade(): Promise<void> {
    try {
      // Demonstrate facade pattern by using multiple underlying services
      const bookDetails = await this.bookFacade.getBookDetails(1).toPromise();
      const availability = await this.bookFacade.checkAvailability(1).toPromise();
      const recommendations = await this.bookFacade.getRecommendations(1).toPromise();

      this.facadeResult.set({
        pattern: 'Facade Pattern',
        description: 'Unified interface combining BookService, InventoryService, and ReservationService',
        demo: {
          bookDetails: bookDetails?.title,
          availability,
          recommendationsCount: recommendations?.length,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      this.facadeResult.set({ error: 'Facade demo failed', details: error });
    }
  }

  async demonstrateBookSearch(): Promise<void> {
    try {
      const searchResults = await this.bookFacade.searchBooks('gatsby', { genre: 'Fiction' }).toPromise();

      this.facadeResult.set({
        pattern: 'Facade Pattern - Search',
        description: 'Complex search combining multiple filters and data sources',
        demo: {
          query: 'gatsby',
          filters: { genre: 'Fiction' },
          resultsCount: searchResults?.length,
          results: searchResults?.map(book => book.title),
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      this.facadeResult.set({ error: 'Search demo failed', details: error });
    }
  }

  demonstrateSingleton(): void {
    // Demonstrate singleton pattern - same instance everywhere
    const config1 = this.libraryConfig;
    const config2 = LibraryConfigService.getInstance();
    const config3 = inject(LibraryConfigService);

    const settings = config1.getLibrarySettings();
    const fineRate = config1.getFineRate();
    const theme = config1.getCurrentTheme();

    this.singletonResult.set({
      pattern: 'Singleton Pattern',
      description: 'Single instance of LibraryConfigService across the application',
      demo: {
        sameInstance: config1 === config2 && config2 === config3,
        instanceCount: 1,
        currentSettings: {
          fineRate,
          theme,
          maxLoanPeriod: settings.maxLoanPeriod,
          libraryOpen: this.libraryConfig.isLibraryOpen()
        },
        timestamp: new Date().toISOString()
      }
    });
  }

  toggleTheme(): void {
    const currentTheme = this.libraryConfig.getCurrentTheme();
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    this.libraryConfig.setTheme(newTheme);

    this.singletonResult.set({
      pattern: 'Singleton Pattern - Theme Toggle',
      description: 'Global state change affects entire application',
      demo: {
        previousTheme: currentTheme,
        newTheme,
        globalStateChanged: true,
        timestamp: new Date().toISOString()
      }
    });
  }

  async demonstrateNotifications(): Promise<void> {
    try {
      // Set user preferences
      this.notificationLocator.setUserNotificationPreferences('user1', {
        email: true,
        sms: false,
        push: true,
        inApp: true,
        reminderDays: [3, 1]
      });

      // Send notification through service locator
      const emailResult = await this.notificationLocator.sendNotification(
        'email',
        'user1@example.com',
        'book-due-reminder',
        {
          memberName: 'John Doe',
          bookTitle: 'The Great Gatsby',
          dueDate: '2024-02-15'
        }
      ).toPromise();

      const availableProviders = this.notificationLocator.getAvailableProviders();
      const providerStatus = this.notificationLocator.getProviderStatus();

      this.notificationResult.set({
        pattern: 'Service Locator Pattern',
        description: 'Dynamic provider discovery and fallback mechanism',
        demo: {
          emailSent: emailResult,
          availableProviders,
          providerStatus,
          userPreferences: this.notificationLocator.getUserNotificationPreferences('user1'),
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      this.notificationResult.set({ error: 'Notification demo failed', details: error });
    }
  }

  async sendBulkNotifications(): Promise<void> {
    try {
      const bulkNotifications = [
        {
          recipient: 'user1@example.com',
          template: 'book-due-reminder',
          data: { memberName: 'John', bookTitle: 'Book 1', dueDate: '2024-02-15' },
          priority: 'normal' as const
        },
        {
          recipient: 'user2@example.com',
          template: 'book-overdue',
          data: { bookTitle: 'Book 2' },
          priority: 'high' as const
        }
      ];

      const results = await this.notificationLocator.sendBulkNotifications(bulkNotifications).toPromise();

      this.notificationResult.set({
        pattern: 'Service Locator - Bulk Notifications',
        description: 'Multiple notifications with priority-based routing',
        demo: {
          totalNotifications: bulkNotifications.length,
          results: results?.map(r => ({
            recipient: r.recipient,
            success: r.success,
            provider: r.provider
          })),
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      this.notificationResult.set({ error: 'Bulk notification demo failed', details: error });
    }
  }

  async demonstrateAllPatterns(): Promise<void> {
    try {
      // Step 1: Use Singleton to get configuration
      const config = this.libraryConfig.getLibrarySettings();

      // Step 2: Use Facade to process a book reservation
      const bookDetails = await this.bookFacade.getBookDetails(1).toPromise();
      const reservationResult = await this.bookFacade.reserveBook(1, 1).toPromise();

      // Step 3: Use Service Locator to send confirmation notification
      const notificationResult = await this.notificationLocator.sendNotification(
        'email',
        'user1@example.com',
        'reservation-confirmed',
        {
          memberName: 'John Doe',
          bookTitle: bookDetails?.title,
          confirmationNumber: reservationResult?.id
        }
      ).toPromise();

      this.combinedResult.set({
        workflow: 'Complete Library Management Workflow',
        description: 'All three design patterns working together',
        steps: [
          {
            step: 1,
            pattern: 'Singleton',
            action: 'Retrieved library configuration',
            result: { fineRate: config.fineRate, maxLoanPeriod: config.maxLoanPeriod }
          },
          {
            step: 2,
            pattern: 'Facade',
            action: 'Processed book reservation',
            result: { bookTitle: bookDetails?.title, reservationId: reservationResult?.id }
          },
          {
            step: 3,
            pattern: 'Service Locator',
            action: 'Sent confirmation notification',
            result: { notificationSent: notificationResult }
          }
        ],
        summary: {
          patternsUsed: 3,
          operationsCompleted: 3,
          integrationSuccessful: true,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      this.combinedResult.set({
        error: 'Combined workflow failed',
        details: error,
        timestamp: new Date().toISOString()
      });
    }
  }
}
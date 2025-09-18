import { Component, input, output } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-search',
  template: `
    <div class="search-container">
      <input
        type="text"
        placeholder="{{ placeholder() }}"
        [value]="searchTerm()"
        (input)="onSearchChange($event)"
        class="search-input"
      />
      @if (searchTerm()) {
        <button (click)="clearSearch()" class="clear-button">×</button>
      }
    </div>
  `,
  styles: [`
    .search-container {
      position: relative;
      display: inline-block;
      width: 100%;
      max-width: 300px;
    }

    .search-input {
      width: 100%;
      padding: 8px 30px 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
    }

    .search-input:focus {
      outline: none;
      border-color: #007bff;
    }

    .clear-button {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      font-size: 18px;
      cursor: pointer;
      color: #999;
    }

    .clear-button:hover {
      color: #333;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchComponent {
  placeholder = input<string>('Search...');
  searchTerm = input<string>('');
  searchChange = output<string>();

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchChange.emit(target.value);
  }

  clearSearch(): void {
    this.searchChange.emit('');
  }
}
import { Directive, ElementRef, input, effect } from '@angular/core';
import { inject } from '@angular/core';

@Directive({
  selector: '[appTextHighlight]',
  standalone: true
})
export class TextHighlightDirective {
  private el = inject(ElementRef);

  searchTerm = input<string>('', { alias: 'appTextHighlight' });

  constructor() {
    effect(() => {
      this.highlightText(this.searchTerm());
    });
  }

  private highlightText(term: string): void {
    const element = this.el.nativeElement;
    const originalText = element.textContent || '';

    if (!term) {
      element.innerHTML = originalText;
      return;
    }

    const regex = new RegExp(`(${term})`, 'gi');
    const highlightedText = originalText.replace(regex, '<span class="highlight">$1</span>');
    element.innerHTML = highlightedText;
  }
}
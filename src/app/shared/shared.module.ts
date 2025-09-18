import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchComponent } from './components/search.component';
import { DateFormatPipe } from './pipes/date-format.pipe';
import { TextHighlightDirective } from './directives/text-highlight.directive';

@NgModule({
  imports: [
    CommonModule,
    SearchComponent,
    DateFormatPipe,
    TextHighlightDirective
  ],
  exports: [
    SearchComponent,
    DateFormatPipe,
    TextHighlightDirective
  ]
})
export class SharedModule { }
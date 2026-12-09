import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RepoDirectory } from '../../services/repo-directory';

interface TopicPreset {
  readonly label: string;
  readonly query: string;
}

@Component({
  selector: 'app-catalog-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './catalog-page.html',
  styleUrl: './catalog-page.css'
})
export class CatalogPage {
  readonly directory = inject(RepoDirectory);
  readonly queryInput = signal<string>(this.directory.activeQuery());

  readonly presets: readonly TopicPreset[] = [
    { label: 'Angular Ecosystem', query: 'topic:angular stars:>1500' },
    { label: 'TypeScript Tools', query: 'topic:typescript stars:>5000' },
    { label: 'RxJS & Streams', query: 'topic:rxjs' },
    { label: 'Vite Ecosystem', query: 'org:vitejs' }
  ];

  onLiveQueryChange(value: string): void {
    this.queryInput.set(value);
    this.directory.queueLiveSearch(value);
  }

  selectPreset(query: string): void {
    this.queryInput.set(query);
    this.directory.triggerImmediateSearch(query);
  }

  submitQuery(): void {
    this.directory.triggerImmediateSearch(this.queryInput());
  }
}
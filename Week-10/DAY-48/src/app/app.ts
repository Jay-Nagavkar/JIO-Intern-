import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppFooter } from './components/app-footer/app-footer';
import { MetricCard } from './components/metric-card/metric-card';
import { Navbar } from './components/navbar/navbar';
import { SprintColumn } from './components/sprint-column/sprint-column';
import { TaskComposer } from './components/task-composer/task-composer';
import { TaskInspector } from './components/task-inspector/task-inspector';
import { SprintStore } from './services/sprint-store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    FormsModule,
    Navbar,
    MetricCard,
    TaskInspector,
    TaskComposer,
    SprintColumn,
    AppFooter
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly store = inject(SprintStore);
  readonly compactDensity = signal<boolean>(false);

  toggleDensity(): void {
    this.compactDensity.update((value) => !value);
  }
}
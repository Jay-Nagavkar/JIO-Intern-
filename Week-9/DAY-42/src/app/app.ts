import { Component } from '@angular/core';
import { AppFooter } from './components/app-footer/app-footer';
import { MetricCard } from './components/metric-card/metric-card';
import { Navbar } from './components/navbar/navbar';
import { SprintColumn } from './components/sprint-column/sprint-column';
import type { SprintMetric, SprintTask } from './models/sprint.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Navbar, MetricCard, SprintColumn, AppFooter],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly metrics: readonly SprintMetric[] = [
    { id: 'm1', label: 'Sprint Velocity', value: '24 pts', trend: '+4 pts vs Sprint 8' },
    { id: 'm2', label: 'Active Components', value: '5', trend: '100% Standalone' },
    { id: 'm3', label: 'Encapsulation', value: 'Emulated', trend: 'Scoped CSS Active' }
  ];

  readonly tasks: readonly SprintTask[] = [
    {
      id: 't1',
      title: 'Scaffold standalone component tree',
      category: 'Architecture',
      priority: 'high',
      status: 'done',
      estimateHours: 2
    },
    {
      id: 't2',
      title: 'Configure scoped component CSS rules',
      category: 'Styling',
      priority: 'medium',
      status: 'in-progress',
      estimateHours: 3
    },
    {
      id: 't3',
      title: 'Add template property & event bindings',
      category: 'Templates',
      priority: 'high',
      status: 'backlog',
      estimateHours: 3
    },
    {
      id: 't4',
      title: 'Implement dynamic category filtering',
      category: 'Control Flow',
      priority: 'low',
      status: 'backlog',
      estimateHours: 2
    }
  ];

  get backlogTasks(): readonly SprintTask[] {
    return this.tasks.filter((task) => task.status === 'backlog');
  }

  get inProgressTasks(): readonly SprintTask[] {
    return this.tasks.filter((task) => task.status === 'in-progress');
  }

  get doneTasks(): readonly SprintTask[] {
    return this.tasks.filter((task) => task.status === 'done');
  }
}
import { Component, input } from '@angular/core';
import type { SprintMetric } from '../../models/sprint.model';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  templateUrl: './metric-card.html',
  styleUrl: './metric-card.css'
})
export class MetricCard {
  readonly metric = input.required<SprintMetric>();
}
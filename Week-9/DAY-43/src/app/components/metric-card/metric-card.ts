import { Component, Input } from '@angular/core';
import type { SprintMetric } from '../../models/sprint.model';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  templateUrl: './metric-card.html',
  styleUrl: './metric-card.css'
})
export class MetricCard {
  @Input({ required: true }) metric!: SprintMetric;
}
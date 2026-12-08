import { Component, inject } from '@angular/core';
import { SprintStore } from '../../services/sprint-store';

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  readonly store = inject(SprintStore);
  readonly appTitle = 'SprintBoard';
  readonly moduleBadge = 'Week 10 • Signals, Services & Forms';
}
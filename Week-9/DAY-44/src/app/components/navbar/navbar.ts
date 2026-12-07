import { Component } from '@angular/core';

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  readonly appTitle = 'SprintBoard';
  readonly moduleBadge = 'Week 9 • Angular Standalone';
}
import { Component } from '@angular/core';
import { Navbar } from './components/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Navbar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly currentDay = 41;
  readonly focusTopic = 'Angular CLI, Standalone Architecture & Component Generation';
}
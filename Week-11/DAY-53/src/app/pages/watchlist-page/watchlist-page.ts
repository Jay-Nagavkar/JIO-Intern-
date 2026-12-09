import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RepoDirectory } from '../../services/repo-directory';

@Component({
  selector: 'app-watchlist-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './watchlist-page.html',
  styleUrl: './watchlist-page.css'
})
export class WatchlistPage {
  readonly directory = inject(RepoDirectory);
}
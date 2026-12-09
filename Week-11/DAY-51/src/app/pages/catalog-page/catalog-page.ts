import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RepoDirectory } from '../../services/repo-directory';

@Component({
  selector: 'app-catalog-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './catalog-page.html',
  styleUrl: './catalog-page.css'
})
export class CatalogPage {
  readonly directory = inject(RepoDirectory);
}
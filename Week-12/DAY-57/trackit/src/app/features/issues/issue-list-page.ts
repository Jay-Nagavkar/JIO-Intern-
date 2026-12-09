import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-issue-list-page',
  template: `<h1>Issues</h1>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueListPage {}

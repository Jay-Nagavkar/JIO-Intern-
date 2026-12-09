import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-issue-detail-page',
  template: `<h1>Issue #{{ id() }}</h1>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueDetailPage {
  readonly id = input.required<string>();
}

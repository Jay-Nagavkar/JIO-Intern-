import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-issue-form-page',
  template: `
    @if (id()) {
      <h1>Edit Issue #{{ id() }}</h1>
    } @else {
      <h1>New Issue</h1>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueFormPage {
  readonly id = input<string>();
}

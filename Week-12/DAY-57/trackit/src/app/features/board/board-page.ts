import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-board-page',
  template: `<h1>Board</h1>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoardPage {}

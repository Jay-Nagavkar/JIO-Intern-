import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskInspector } from './task-inspector';

describe('TaskInspector', () => {
  let component: TaskInspector;
  let fixture: ComponentFixture<TaskInspector>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskInspector],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskInspector);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

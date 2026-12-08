import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskComposer } from './task-composer';

describe('TaskComposer', () => {
  let component: TaskComposer;
  let fixture: ComponentFixture<TaskComposer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskComposer],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskComposer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

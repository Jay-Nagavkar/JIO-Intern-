export type WorkflowStage = "backlog" | "in-progress" | "review";

export interface WorkflowTask {
  readonly id: string;
  readonly title: string;
  readonly owner: string;
  readonly stage: WorkflowStage;
}

export interface WorkflowState {
  readonly entities: Readonly<Record<string, WorkflowTask>>;
  readonly orderedIds: readonly string[];
  readonly selectedTaskId: string | null;
}

export type WorkflowAction =
  | {
      readonly type: "TASK_ADDED";
      readonly payload: {
        readonly id: string;
        readonly title: string;
        readonly owner: string;
      };
    }
  | {
      readonly type: "TASK_MOVED";
      readonly payload: {
        readonly id: string;
        readonly nextStage: WorkflowStage;
      };
    }
  | {
      readonly type: "TASK_DELETED";
      readonly payload: {
        readonly id: string;
      };
    }
  | {
      readonly type: "TASK_SELECTED";
      readonly payload: {
        readonly id: string | null;
      };
    }
  | {
      readonly type: "BOARD_RESET";
    };
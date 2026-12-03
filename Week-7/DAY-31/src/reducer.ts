import type { WorkflowAction, WorkflowState, WorkflowTask } from "./types.ts";

export const INITIAL_WORKFLOW_STATE: WorkflowState = {
  entities: {
    "WF-101": {
      id: "WF-101",
      title: "Normalize entity lookup map and ID ordering",
      owner: "Jay",
      stage: "review"
    },
    "WF-102": {
      id: "WF-102",
      title: "Consolidate multi-step board actions into useReducer",
      owner: "Vedant",
      stage: "in-progress"
    },
    "WF-103": {
      id: "WF-103",
      title: "Eliminate duplicated selectedTask object state",
      owner: "Ketaki",
      stage: "backlog"
    }
  },
  orderedIds: ["WF-101", "WF-102", "WF-103"],
  selectedTaskId: "WF-101"
};

function assertNever(value: never): never {
  throw new Error(`Unhandled workflow action: ${JSON.stringify(value)}`);
}

export function workflowReducer(
  state: WorkflowState,
  action: WorkflowAction
): WorkflowState {
  switch (action.type) {
    case "TASK_ADDED": {
      const newTask: WorkflowTask = {
        id: action.payload.id,
        title: action.payload.title,
        owner: action.payload.owner,
        stage: "backlog"
      };

      return {
        ...state,
        entities: {
          ...state.entities,
          [newTask.id]: newTask
        },
        orderedIds: [newTask.id, ...state.orderedIds],
        selectedTaskId: newTask.id
      };
    }

    case "TASK_MOVED": {
      const existing = state.entities[action.payload.id];
      if (existing === undefined) {
        return state;
      }

      return {
        ...state,
        entities: {
          ...state.entities,
          [existing.id]: {
            ...existing,
            stage: action.payload.nextStage
          }
        }
      };
    }

    case "TASK_DELETED": {
      const { [action.payload.id]: removed, ...remainingEntities } = state.entities;
      if (removed === undefined) {
        return state;
      }

      return {
        ...state,
        entities: remainingEntities,
        orderedIds: state.orderedIds.filter(id => id !== action.payload.id),
        selectedTaskId:
          state.selectedTaskId === action.payload.id ? null : state.selectedTaskId
      };
    }

    case "TASK_SELECTED": {
      if (
        action.payload.id !== null &&
        state.entities[action.payload.id] === undefined
      ) {
        return state;
      }

      return {
        ...state,
        selectedTaskId: action.payload.id
      };
    }

    case "BOARD_RESET": {
      return INITIAL_WORKFLOW_STATE;
    }

    default:
      return assertNever(action);
  }
}
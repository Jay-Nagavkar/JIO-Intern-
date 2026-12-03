import { useReducer } from "react";
import { TaskCreatorForm } from "./components/TaskCreatorForm.tsx";
import { WorkflowColumn } from "./components/WorkflowColumn.tsx";
import { INITIAL_WORKFLOW_STATE, workflowReducer } from "./reducer.ts";
import type { WorkflowStage, WorkflowTask } from "./types.ts";

export function App() {
  const [state, dispatch] = useReducer(workflowReducer, INITIAL_WORKFLOW_STATE);

  const allTasks: WorkflowTask[] = state.orderedIds
    .map(id => state.entities[id])
    .filter((task): task is WorkflowTask => task !== undefined);

  const backlogTasks = allTasks.filter(task => task.stage === "backlog");
  const inProgressTasks = allTasks.filter(task => task.stage === "in-progress");
  const reviewTasks = allTasks.filter(task => task.stage === "review");

  const selectedTask =
    state.selectedTaskId !== null ? state.entities[state.selectedTaskId] : undefined;

  function handleAddTask(title: string, owner: string): void {
    dispatch({
      type: "TASK_ADDED",
      payload: {
        id: `WF-${String(Date.now()).slice(-4)}`,
        title,
        owner
      }
    });
  }

  function handleMoveTask(id: string, nextStage: WorkflowStage): void {
    dispatch({
      type: "TASK_MOVED",
      payload: { id, nextStage }
    });
  }

  function handleSelectTask(id: string): void {
    dispatch({
      type: "TASK_SELECTED",
      payload: { id }
    });
  }

  function handleDeleteTask(id: string): void {
    dispatch({
      type: "TASK_DELETED",
      payload: { id }
    });
  }

  return (
    <main className="app-container">
      <header className="page-header">
        <div>
          <h1>Normalized Sprint Workflow Engine</h1>
          <p className="subtitle">Week 7 Day 31: State Structure, Normalized Entities &amp; useReducer</p>
        </div>
        <div className="header-actions">
          <span className="stat-pill">{allTasks.length} Normalized Entities</span>
          <button
            type="button"
            className="btn"
            onClick={() => dispatch({ type: "BOARD_RESET" })}
          >
            Reset Board
          </button>
        </div>
      </header>

      <TaskCreatorForm onAddTask={handleAddTask} />

      {selectedTask !== undefined && (
        <div className="inspector-bar" role="status" aria-live="polite">
          <span>
            <strong>Selected Entity ({selectedTask.id}):</strong> {selectedTask.title} — Stage:{" "}
            <strong>{selectedTask.stage}</strong> (Owner: {selectedTask.owner})
          </span>
          <button
            type="button"
            className="mini-btn"
            onClick={() => dispatch({ type: "TASK_SELECTED", payload: { id: null } })}
          >
            Clear Selection
          </button>
        </div>
      )}

      <div className="board-grid">
        <WorkflowColumn
          title="Backlog"
          stage="backlog"
          tasks={backlogTasks}
          selectedTaskId={state.selectedTaskId}
          onMoveTask={handleMoveTask}
          onSelectTask={handleSelectTask}
          onDeleteTask={handleDeleteTask}
        />
        <WorkflowColumn
          title="In Progress"
          stage="in-progress"
          tasks={inProgressTasks}
          selectedTaskId={state.selectedTaskId}
          onMoveTask={handleMoveTask}
          onSelectTask={handleSelectTask}
          onDeleteTask={handleDeleteTask}
        />
        <WorkflowColumn
          title="Ready for Review"
          stage="review"
          tasks={reviewTasks}
          selectedTaskId={state.selectedTaskId}
          onMoveTask={handleMoveTask}
          onSelectTask={handleSelectTask}
          onDeleteTask={handleDeleteTask}
        />
      </div>
    </main>
  );
}

export default App;
import type { WorkflowStage, WorkflowTask } from "../types.ts";

interface WorkflowColumnProps {
  readonly title: string;
  readonly stage: WorkflowStage;
  readonly tasks: readonly WorkflowTask[];
  readonly selectedTaskId: string | null;
  readonly onMoveTask: (id: string, nextStage: WorkflowStage) => void;
  readonly onSelectTask: (id: string) => void;
  readonly onDeleteTask: (id: string) => void;
}

const OTHER_STAGES: Record<WorkflowStage, readonly { readonly stage: WorkflowStage; readonly label: string }[]> = {
  backlog: [
    { stage: "in-progress", label: "Start" },
    { stage: "review", label: "Review" }
  ],
  "in-progress": [
    { stage: "backlog", label: "Backlog" },
    { stage: "review", label: "Review" }
  ],
  review: [
    { stage: "backlog", label: "Backlog" },
    { stage: "in-progress", label: "Rework" }
  ]
};

export function WorkflowColumn({
  title,
  stage,
  tasks,
  selectedTaskId,
  onMoveTask,
  onSelectTask,
  onDeleteTask
}: WorkflowColumnProps) {
  const moveTargets = OTHER_STAGES[stage];

  return (
    <section className="column-box" aria-label={`${title} column`}>
      <header className="column-header">
        <h2 className="column-title">{title}</h2>
        <span className="count-badge">{tasks.length}</span>
      </header>

      {tasks.length === 0 ? (
        <p className="empty-col">No tasks in {title}.</p>
      ) : (
        <ul className="task-list">
          {tasks.map(task => {
            const isSelected = task.id === selectedTaskId;
            return (
              <li
                key={task.id}
                className={isSelected ? "task-card selected" : "task-card"}
              >
                <div className="task-top">
                  <span className="task-id">{task.id}</span>
                  <span className="owner-chip">{task.owner}</span>
                </div>

                <p className="task-title">{task.title}</p>

                <div className="card-controls">
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => onSelectTask(task.id)}
                  >
                    {isSelected ? "Selected" : "Inspect"}
                  </button>

                  {moveTargets.map(target => (
                    <button
                      key={target.stage}
                      type="button"
                      className="mini-btn"
                      onClick={() => onMoveTask(task.id, target.stage)}
                    >
                      {target.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    className="mini-btn danger"
                    onClick={() => onDeleteTask(task.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
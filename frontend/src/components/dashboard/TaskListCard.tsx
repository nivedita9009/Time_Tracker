import { useMemo, useState } from "react";
import { TASK_TRANSITIONS } from "../../constants/tasks";
import type { Task, TaskStatus } from "../../types";

interface TaskListCardProps {
  tasks: Task[];
  projectNameById: Record<string, string>;
  onMoveTask: (taskId: string, status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

export function TaskListCard({
  tasks,
  projectNameById,
  onMoveTask,
  onEditTask,
  onDeleteTask,
}: TaskListCardProps) {
  const initialSelections = useMemo(
    () =>
      Object.fromEntries(
        tasks
          .filter((task) => TASK_TRANSITIONS[task.status].length > 0)
          .map((task) => [task.id, TASK_TRANSITIONS[task.status][0]]),
      ) as Record<string, TaskStatus>,
    [tasks],
  );

  const [selectedStatusByTask, setSelectedStatusByTask] = useState<
    Record<string, TaskStatus>
  >({});

  function selectedStatus(task: Task): TaskStatus | undefined {
    const available = TASK_TRANSITIONS[task.status];

    return (
      selectedStatusByTask[task.id] ||
      initialSelections[task.id] ||
      available[0]
    );
  }

  return (
    <article className="card span-2">
      <h2>Tasks</h2>

      {tasks.length === 0 ? (
        <p className="muted">No tasks yet</p>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <div key={task.id} className="task-item">
              <div>
                <strong>{task.title}</strong>

                <p className="muted">
                  {projectNameById[task.project_id] || "Unknown project"} |{" "}
                  {task.priority} | {task.status}
                </p>
              </div>

              <div className="inline-actions">
                <button onClick={() => onEditTask(task)}>Edit</button>
                <button onClick={() => onDeleteTask(task)}>Delete</button>
                {TASK_TRANSITIONS[task.status].length > 0 ? (
                  <>
                    <select
                      value={selectedStatus(task)}
                      onChange={(event) =>
                        setSelectedStatusByTask((previous) => ({
                          ...previous,
                          [task.id]: event.target.value as TaskStatus,
                        }))
                      }
                    >
                      {TASK_TRANSITIONS[task.status].map((nextStatus) => (
                        <option key={nextStatus} value={nextStatus}>
                          {nextStatus}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() =>
                        onMoveTask(task.id, selectedStatus(task) as TaskStatus)
                      }
                    >
                      Update Status
                    </button>
                  </>
                ) : (
                  <span className="muted">No further status transitions</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

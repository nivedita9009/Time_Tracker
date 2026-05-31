import type * as React from "react";
import { TASK_PRIORITIES } from "../../constants/tasks";
import type { TaskPriority } from "../../types";

interface SelectOption {
  id: string;
  label: string;
}

interface CreateTaskCardProps {
  title: string;
  description: string;
  projectId: string;
  assigneeId: string;
  priority: TaskPriority;
  dueDate: string;

  projectOptions: SelectOption[];
  assigneeOptions: SelectOption[];

  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onProjectIdChange: (value: string) => void;
  onAssigneeIdChange: (value: string) => void;
  onPriorityChange: (value: TaskPriority) => void;
  onDueDateChange: (value: string) => void;

  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function CreateTaskCard({
  title,
  description,
  projectId,
  assigneeId,
  priority,
  dueDate,
  projectOptions,
  assigneeOptions,
  onTitleChange,
  onDescriptionChange,
  onProjectIdChange,
  onAssigneeIdChange,
  onPriorityChange,
  onDueDateChange,
  onSubmit,
}: CreateTaskCardProps) {
  return (
    <article className="card">
      <h2>Create Task</h2>

      <form onSubmit={onSubmit} className="stack">
        <label>
          Title
          <input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            required
          />
        </label>

        <label>
          Description
          <input
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
          />
        </label>

        <label>
          Project
          <select
            value={projectId}
            onChange={(event) => onProjectIdChange(event.target.value)}
            required
          >
            <option value="">Select project</option>

            {projectOptions.map((project) => (
              <option key={project.id} value={project.id}>
                {project.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Assignee
          <select
            value={assigneeId}
            onChange={(event) => onAssigneeIdChange(event.target.value)}
            required
          >
            <option value="">Select assignee</option>

            {assigneeOptions.map((assignee) => (
              <option key={assignee.id} value={assignee.id}>
                {assignee.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Priority
          <select
            value={priority}
            onChange={(event) =>
              onPriorityChange(event.target.value as TaskPriority)
            }
          >
            {TASK_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label>
          Due date
          <input
            type="date"
            value={dueDate}
            onChange={(event) => onDueDateChange(event.target.value)}
          />
        </label>

        <button type="submit">Create Task</button>
      </form>
    </article>
  );
}

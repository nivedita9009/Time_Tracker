import type * as React from "react";

interface CreateProjectCardProps {
  projectName: string;
  projectDescription: string;

  onProjectNameChange: (value: string) => void;
  onProjectDescriptionChange: (value: string) => void;

  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function CreateProjectCard({
  projectName,
  projectDescription,
  onProjectNameChange,
  onProjectDescriptionChange,
  onSubmit,
}: CreateProjectCardProps) {
  return (
    <article className="card">
      <h2>Create Project</h2>

      <form onSubmit={onSubmit} className="stack">
        <label>
          Name
          <input
            value={projectName}
            onChange={(event) => onProjectNameChange(event.target.value)}
            required
          />
        </label>

        <label>
          Description
          <input
            value={projectDescription}
            onChange={(event) => onProjectDescriptionChange(event.target.value)}
          />
        </label>

        <button type="submit">Create</button>
      </form>
    </article>
  );
}

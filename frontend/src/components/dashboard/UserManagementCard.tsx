import type * as React from "react";
import type { Role } from "../../types";

const ROLE_OPTIONS: Role[] = ["ADMIN", "MANAGER", "MEMBER"];

interface UserManagementCardProps {
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
  }[];

  name: string;
  email: string;
  password: string;
  role: Role;

  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onRoleChange: (value: Role) => void;

  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function UserManagementCard({
  users,
  name,
  email,
  password,
  role,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onRoleChange,
  onSubmit,
}: UserManagementCardProps) {
  return (
    <article className="card">
      <h2>Users (Admin)</h2>

      <form onSubmit={onSubmit} className="stack">
        <label>
          Name
          <input
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            required
          />
        </label>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            required
          />
        </label>

        <label>
          Role
          <select
            value={role}
            onChange={(event) => onRoleChange(event.target.value as Role)}
          >
            {ROLE_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <button type="submit">Create User</button>
      </form>

      <div className="list-block">
        {users.length === 0 ? (
          <p className="muted">No users available.</p>
        ) : (
          users.map((user) => (
            <p key={user.id} className="muted">
              {user.name} ({user.role}) - {user.email}
            </p>
          ))
        )}
      </div>
    </article>
  );
}

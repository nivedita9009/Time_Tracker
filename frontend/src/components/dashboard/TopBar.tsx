import type { User } from "../../types";

interface TopBarProps {
  currentUser: User;
  onRefresh: () => void;
  onRefreshSession: () => void;
  onLogout: () => void;
}

export function TopBar({ currentUser, onRefresh, onRefreshSession, onLogout }: TopBarProps) {
  return (
    <header className="topbar">
      <div>
        <h1>Task Board</h1>

        <p>
          {currentUser.name} ({currentUser.role})
        </p>
      </div>

      <div className="actions">
        <button onClick={onRefresh}>Refresh</button>
        <button onClick={onRefreshSession}>Refresh token</button>
        <button onClick={onLogout}>Logout</button>
      </div>
    </header>
  );
}

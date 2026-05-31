import type * as React from "react";

interface AuthCardProps {
  mode: "login" | "register";
  message: string;
  email: string;
  password: string;
  name: string;
  orgName: string;

  onModeChange: (mode: "login" | "register") => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onOrgNameChange: (value: string) => void;

  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function AuthCard({
  mode,
  message,
  email,
  password,
  name,
  orgName,
  onModeChange,
  onEmailChange,
  onPasswordChange,
  onNameChange,
  onOrgNameChange,
  onSubmit,
}: AuthCardProps) {
  return (
    <main className="auth-page">
      <section className="card auth-card">
        <h1>Team Task Tracker</h1>

        <p className="muted">React frontend connected to your backend API</p>

        <div className="tabs">
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => onModeChange("login")}
            type="button"
          >
            Login
          </button>

          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => onModeChange("register")}
            type="button"
          >
            Register Org
          </button>
        </div>

        <form onSubmit={onSubmit} className="stack">
          {mode === "register" && (
            <>
              <label>
                Organization
                <input
                  value={orgName}
                  onChange={(event) => onOrgNameChange(event.target.value)}
                  required
                />
              </label>

              <label>
                Name
                <input
                  value={name}
                  onChange={(event) => onNameChange(event.target.value)}
                  required
                />
              </label>
            </>
          )}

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

          <button type="submit">
            {mode === "login" ? "Login" : "Register & Login"}
          </button>
        </form>

        {message && <p className="message">{message}</p>}
      </section>
    </main>
  );
}

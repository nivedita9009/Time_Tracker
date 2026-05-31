import type * as React from "react";
import { useMemo, useState } from "react";

import {
  createUser,
  createProject,
  createTask,
  deleteTask,
  getProjects,
  getTasks,
  getUsers,
  login,
  refreshAuth,
  register,
  updateTask,
  updateTaskStatus,
} from "./api";

import { AuthCard } from "./components/auth/AuthCard";
import { CreateProjectCard } from "./components/dashboard/CreateProjectCard";
import { CreateTaskCard } from "./components/dashboard/CreateTaskCard";
import { TaskListCard } from "./components/dashboard/TaskListCard";
import { TopBar } from "./components/dashboard/TopBar";
import { UserManagementCard } from "./components/dashboard/UserManagementCard";
import { TASK_PRIORITIES, TASK_STATUSES } from "./constants/tasks";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { clearSession, setSession } from "./store/slices/authSlice";
import { clearWorkspace, setWorkspace } from "./store/slices/workspaceSlice";

import type { BasicUser, Role, Task, TaskPriority, TaskStatus } from "./types";

function App() {
  const dispatch = useAppDispatch();

  const token = useAppSelector((state) => state.auth.token);
  const refreshToken = useAppSelector((state) => state.auth.refreshToken);
  const currentUser = useAppSelector((state) => state.auth.currentUser);
  const projects = useAppSelector((state) => state.workspace.projects);
  const tasks = useAppSelector((state) => state.workspace.tasks);
  const users = useAppSelector((state) => state.workspace.users);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("admin@acme.com");
  const [password, setPassword] = useState("password123");
  const [name, setName] = useState("Admin User");
  const [orgName, setOrgName] = useState("Acme");
  const [projectName, setProjectName] = useState("Platform Revamp");
  const [projectDescription, setProjectDescription] = useState("Core project");
  const [taskTitle, setTaskTitle] = useState("Implement API integration");
  const [taskDescription, setTaskDescription] = useState(
    "Wire React client with backend endpoints",
  );

  const [taskPriority, setTaskPriority] = useState<TaskPriority>("MEDIUM");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskProjectId, setTaskProjectId] = useState("");
  const [taskAssigneeId, setTaskAssigneeId] = useState("");

  const [taskStatusFilter, setTaskStatusFilter] = useState("");
  const [taskPriorityFilter, setTaskPriorityFilter] = useState("");
  const [taskAssigneeFilter, setTaskAssigneeFilter] = useState("");
  const [taskPage, setTaskPage] = useState(1);

  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState<Role>("MEMBER");

  const canManageProjects =
    currentUser?.role === "ADMIN" || currentUser?.role === "MANAGER";

  const projectNameById = useMemo(
    () =>
      Object.fromEntries(projects.map((project) => [project.id, project.name])),
    [projects],
  );

  const projectOptions = useMemo(
    () =>
      projects.map((project) => ({
        id: project.id,
        label: project.name,
      })),
    [projects],
  );

  const assigneeOptions = useMemo(
    () =>
      users.map((user) => ({
        id: user.id,
        label: `${user.name} (${user.role})`,
      })),
    [users],
  );

  function getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Something went wrong';
  }
  
  async function loadWorkspace(
    authToken = token,
    activeUser = currentUser,
    taskQueryOverride?: {
      page?: number;
      status?: string;
      priority?: string;
      assignee?: string;
    },
  ) {
    if (!authToken || !activeUser) return;

    try {
      const taskQuery = {
        page: taskQueryOverride?.page ?? taskPage,
        status: taskQueryOverride?.status ?? (taskStatusFilter || undefined),
        priority:
          taskQueryOverride?.priority ?? (taskPriorityFilter || undefined),
        assignee:
          taskQueryOverride?.assignee ?? (taskAssigneeFilter || undefined),
      };

      const [projectsRes, tasksRes] = await Promise.all([
        getProjects(authToken),
        getTasks(authToken, {
          page: taskQuery.page,
          limit: 30,
          status: taskQuery.status,
          priority: taskQuery.priority,
          assignee: taskQuery.assignee,
        }),
      ]);

      let resolvedUsers: BasicUser[] = [];

      const initialProjectId = projectsRes.data[0]?.id || "";

      setTaskProjectId((previous) => previous || initialProjectId);

      setTaskAssigneeId((previous) => previous || activeUser.id);

      if (activeUser.role === "ADMIN") {
        const usersRes = await getUsers(authToken);

        resolvedUsers = usersRes.data;

        setTaskAssigneeId(
          (previous) => previous || usersRes.data[0]?.id || activeUser.id,
        );
      } else {
        resolvedUsers = [
          {
            id: activeUser.id,
            name: activeUser.name,
            email: activeUser.email,
            role: activeUser.role,
          },
        ];
      }

      dispatch(
        setWorkspace({
          projects: projectsRes.data,
          tasks: tasksRes.data,
          users: resolvedUsers,
        }),
      );
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function handleAuthSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    try {
      const response =
        mode === "login"
          ? await login(email, password)
          : await register({
              orgName,
              name,
              email,
              password,
              role: "ADMIN",
            });

      dispatch(
        setSession({
          token: response.accessToken,
          refreshToken: response.refereshToken,
          user: response.user,
        }),
      );

      setMessage("Authenticated successfully. Loading workspace...");

      await loadWorkspace(response.accessToken, response.user);

      setMessage("Workspace loaded.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function handleCreateProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token) return;

    try {
      await createProject(token, {
        name: projectName,
        description: projectDescription,
      });

      setProjectName("");
      setProjectDescription("");

      await loadWorkspace();

      setMessage("Project created.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function handleCreateTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token || !taskProjectId || !taskAssigneeId) {
      setMessage("Select project and assignee.");
      return;
    }

    try {
      await createTask(token, {
        project_id: taskProjectId,
        title: taskTitle,
        description: taskDescription,
        priority: taskPriority,
        assignee_id: taskAssigneeId,
        due_date: taskDueDate || undefined,
      });

      setTaskTitle("");
      setTaskDescription("");

      await loadWorkspace();

      setMessage("Task created.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function handleCreateUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token) return;

    try {
      await createUser(token, {
        name: newUserName,
        email: newUserEmail,
        password: newUserPassword,
        role: newUserRole,
      });

      setNewUserName("");
      setNewUserEmail("");
      setNewUserPassword("");
      setNewUserRole("MEMBER");

      await loadWorkspace();
      setMessage("User created.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function handleMoveTask(taskId: string, status: TaskStatus) {
    if (!token) return;

    try {
      await updateTaskStatus(token, taskId, status);

      await loadWorkspace();

      setMessage("Task status updated.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function handleEditTask(task: Task) {
    if (!token) return;

    const nextTitle = window.prompt("Task title", task.title);
    if (nextTitle === null) return;

    const nextDescription =
      window.prompt("Task description", task.description || "") ?? "";
    const nextPriority = (
      window.prompt("Priority (LOW, MEDIUM, HIGH)", task.priority) ||
      task.priority
    ).toUpperCase();
    const nextAssigneeId = window.prompt(
      "Assignee ID",
      task.assignee_id || task.assignee_id,
    );
    const nextDueDateInput = window.prompt(
      "Due date (YYYY-MM-DD) or leave empty",
      task.due_date?.slice(0, 10) || "",
    );

    if (!["LOW", "MEDIUM", "HIGH"].includes(nextPriority)) {
      setMessage("Priority must be LOW, MEDIUM, or HIGH.");
      return;
    }

    try {
      await updateTask(token, task.id, {
        title: nextTitle,
        description: nextDescription,
        priority: nextPriority as TaskPriority,
        assignee_id: nextAssigneeId,
        due_date: nextDueDateInput ? nextDueDateInput : null,
      });

      await loadWorkspace();
      setMessage("Task updated.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function handleDeleteTask(task: Task) {
    if (!token) return;

    const shouldDelete = window.confirm(`Delete task "${task.title}"?`);
    if (!shouldDelete) return;

    try {
      await deleteTask(token, task.id);
      await loadWorkspace();
      setMessage("Task deleted.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function handleRefreshSession() {
    if (!refreshToken || !currentUser) return;

    try {
      const tokens = await refreshAuth(refreshToken);

      dispatch(
        setSession({
          token: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user: currentUser,
        }),
      );

      setMessage("Access token refreshed.");
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  function handleLogout() {
    dispatch(clearSession());
    dispatch(clearWorkspace());
    setMessage("Logged out.");
  }

  if (!token || !currentUser) {
    return (
      <AuthCard
        mode={mode}
        message={message}
        email={email}
        password={password}
        name={name}
        orgName={orgName}
        onModeChange={setMode}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onNameChange={setName}
        onOrgNameChange={setOrgName}
        onSubmit={handleAuthSubmit}
      />
    );
  }

  return (
    <main className="dashboard">
      {/* <TopBar
        currentUser={currentUser}
        onRefresh={() => loadWorkspace()}
        onLogout={handleLogout}
      /> */}
      <TopBar
        currentUser={currentUser}
        onRefresh={() => loadWorkspace()}
        onRefreshSession={handleRefreshSession}
        onLogout={handleLogout}
      />

      {message && <p className="message">{message}</p>}

      <section className="grid">
        <article className="card span-2">
          <h2>Task Filters</h2>

          <div className="inline-actions">
            <select
              value={taskStatusFilter}
              onChange={(event) => setTaskStatusFilter(event.target.value)}
            >
              <option value="">All statuses</option>
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={taskPriorityFilter}
              onChange={(event) => setTaskPriorityFilter(event.target.value)}
            >
              <option value="">All priorities</option>
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>

            <select
              value={taskAssigneeFilter}
              onChange={(event) => setTaskAssigneeFilter(event.target.value)}
            >
              <option value="">All assignees</option>
              {assigneeOptions.map((assignee) => (
                <option key={assignee.id} value={assignee.id}>
                  {assignee.label}
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                const page = 1;
                setTaskPage(page);

                void loadWorkspace(token, currentUser, {
                  page,
                  status: taskStatusFilter,
                  priority: taskPriorityFilter,
                  assignee: taskAssigneeFilter,
                });
              }}
            >
              Apply Filters
            </button>

            <button
              onClick={() => {
                const page = 1;

                setTaskStatusFilter("");
                setTaskPriorityFilter("");
                setTaskAssigneeFilter("");
                setTaskPage(page);

                void loadWorkspace(token, currentUser, { page });
              }}
            >
              Reset
            </button>

            <button
              disabled={taskPage <= 1}
              onClick={() => {
                const page = Math.max(taskPage - 1, 1);

                setTaskPage(page);

                void loadWorkspace(token, currentUser, {
                  page,
                  status: taskStatusFilter,
                  priority: taskPriorityFilter,
                  assignee: taskAssigneeFilter,
                });
              }}
            >
              Prev
            </button>

            <span className="muted">Page {taskPage}</span>

            <button
              onClick={() => {
                const page = taskPage + 1;

                setTaskPage(page);

                void loadWorkspace(token, currentUser, {
                  page,
                  status: taskStatusFilter,
                  priority: taskPriorityFilter,
                  assignee: taskAssigneeFilter,
                });
              }}
            >
              Next
            </button>
          </div>
        </article>
        {canManageProjects && (
          <CreateProjectCard
            projectName={projectName}
            projectDescription={projectDescription}
            onProjectNameChange={setProjectName}
            onProjectDescriptionChange={setProjectDescription}
            onSubmit={handleCreateProject}
          />
        )}

        <CreateTaskCard
          title={taskTitle}
          description={taskDescription}
          projectId={taskProjectId}
          assigneeId={taskAssigneeId}
          priority={taskPriority}
          dueDate={taskDueDate}
          projectOptions={projectOptions}
          assigneeOptions={assigneeOptions}
          onTitleChange={setTaskTitle}
          onDescriptionChange={setTaskDescription}
          onProjectIdChange={setTaskProjectId}
          onAssigneeIdChange={setTaskAssigneeId}
          onPriorityChange={setTaskPriority}
          onDueDateChange={setTaskDueDate}
          onSubmit={handleCreateTask}
        />

        <TaskListCard
          tasks={tasks}
          projectNameById={projectNameById}
          onMoveTask={handleMoveTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
        />

        {currentUser.role === "ADMIN" && (
          <UserManagementCard
            users={users}
            name={newUserName}
            email={newUserEmail}
            password={newUserPassword}
            role={newUserRole}
            onNameChange={setNewUserName}
            onEmailChange={setNewUserEmail}
            onPasswordChange={setNewUserPassword}
            onRoleChange={setNewUserRole}
            onSubmit={handleCreateUser}
          />
        )}
      </section>
    </main>
  );
}

export default App;

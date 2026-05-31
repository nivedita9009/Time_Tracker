import type {AuthResponse, Project, Task} from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface RequestOptions extends RequestInit {
    token?: string;
}

async function request<T>(path: string, options: RequestOptions={}): Promise<T> {
    const headers: Record<string, string> = {
        'Content-Type' : 'application/json',
    };
    if(options.headers && typeof options.headers === 'object' && !Array.isArray(options.headers)) {
        Object.assign(headers, options.headers as Record<string, string>);
    }

    if (options.token) {
        headers.Authorization = `Bearer ${options.token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {...options, headers });
    const text = await response.text();
    const payload = text ? JSON.parse(text) : null;

    if(!response.ok) {
        throw new Error(payload?.message || 'API request failed');
    }

    return payload as T;
    
}

export function register(input: {
    orgName: string;
    name: string;
    email: string;
    password: string;
    role: 'ADMIN' | 'MEMBER' | 'MANAGER';
}) {
    return request<AuthResponse>('/auth/register', {method: 'POST', body: JSON.stringify(input)});
}

export function login(email: string, password: string) {
    return request<AuthResponse>('/auth/login', {method: 'POST', body: JSON.stringify({email, password}),
});
}

export function refreshAuth(refreshToken: string) {
  return request<{
    accessToken: string;
    refreshToken: string;
  }>('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}

export function getProjects(token: string) {
    return request<{data: Project[]}>('/projects', {token});
}

export function createProject(token: string, input: {name: string; description?: string}) {
     return request<Project>('/projects', {method: 'POST', token, body: JSON.stringify(input),
     });
}

export function getTasks(
  token: string,
  query: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    assignee?: string;
  } = {}
) {
  const params = new URLSearchParams();

  params.set('page', String(query.page ?? 1));
  params.set('limit', String(query.limit ?? 30));
  if (query.status) {
    params.set('status', query.status);
  }
  if (query.priority) {
    params.set('priority', query.priority);
  }
  if (query.assignee) {
    params.set('assignee', query.assignee);
  }

  return request<{
    page: number;
    limit: number;
    data: Task[];
    cached: boolean;
  }>(`/tasks?${params.toString()}`, { token });
}

export function createTask(
token: string,
input: {
    project_id: string;
    title: string;
    description?: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    assignee_id?: string;
    due_date?: string;
}
) {
    return request<Task>('/tasks', {
        method: 'POST',
        token,
        body: JSON.stringify(input),
    });
}

export function updateTaskStatus(token: string, taskId: string, status: string) {
    return request<Task>(`/tasks/${taskId}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({status}),
    });
}

export function updateTask(
  token: string,
  taskId: string,
  input: {
    title?: string;
    description?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    assignee_id?: string | null;
    due_date?: string | null;
  }
) {
  return request<Task>(`/tasks/${taskId}`, {
    method: 'PUT',
    token,
    body: JSON.stringify(input),
  });
}

export function createUser(
  token: string,
  input: {
    name: string;
    email: string;
    password: string;
    role: 'ADMIN' | 'MANAGER' | 'MEMBER';
  }
) {
  return request<{
    id: string;
    name: string;
    email: string;
    role: string;
  }>('/users', {
    method: 'POST',
    token,
    body: JSON.stringify(input),
  });
}

export function deleteTask(
  token: string,
  taskId: string
) {
  return request<void>(`/tasks/${taskId}`, {
    method: 'DELETE',
    token,
  });
}

export function getUsers(token: string) {
    return request<{data: { id: string; name: string; email: string; role: string} [] }>('/users', {token})
}
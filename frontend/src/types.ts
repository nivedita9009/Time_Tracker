export type Role = 'ADMIN' | 'MANAGER' | 'MEMBER';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'BLOCKED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
    id: string;
    organization_id: string;
    name: string;
    email: string;
    role: Role;
}

export interface BasicUser {
    id: string;
    name: string;
    email: string;
    role: string;
}

export interface Project {
    id: string;
    organization_id: string;
    name: string;
    description: string | null;  
}

export interface Task {
    id: string;
    project_id: string;
    title: string;
    description: string | null;  
    priority: TaskPriority;
    status: TaskStatus;
    assignee_id: string;
    due_date: string | null;
}

export interface AuthResponse {
    user: User;
    accessToken: string;
    refereshToken: string;
}
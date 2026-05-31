import type {
  TaskPriority,
  TaskStatus,
} from '../types';

export const TASK_TRANSITIONS: Record<
  TaskStatus,
  TaskStatus[]
> = {
  TODO: ['IN_PROGRESS', 'BLOCKED'],
  IN_PROGRESS: ['IN_REVIEW', 'BLOCKED'],
  IN_REVIEW: ['DONE', 'BLOCKED'],
  BLOCKED: ['IN_PROGRESS'],
  DONE: [],
};

export const TASK_PRIORITIES: TaskPriority[] = [
  'LOW',
  'MEDIUM',
  'HIGH',
];

export const TASK_STATUSES: TaskStatus[] = [
  'TODO', 'IN_REVIEW', 'IN_PROGRESS', 'BLOCKED', 'DONE'
];

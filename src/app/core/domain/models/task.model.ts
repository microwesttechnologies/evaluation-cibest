import { createId } from '../utils/id';

export type TaskStatus = 'pending' | 'in_execution' | 'closed';

export const TASK_STATUSES: TaskStatus[] = ['pending', 'in_execution', 'closed'];

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  completed: boolean;
  categoryIds: string[];
  dueAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskCreateInput = {
  title: string;
  description?: string;
  categoryIds?: string[];
  status?: TaskStatus;
  dueAt?: string;
};

export type TaskUpdateInput = {
  title?: string;
  description?: string;
  categoryIds?: string[];
  status?: TaskStatus;
  completed?: boolean;
  dueAt?: string | null;
};

export type TaskSemaphore = 'none' | 'green' | 'yellow' | 'red' | 'done';

export type TaskFormValue = {
  title: string;
  description: string;
  categoryIds: string[];
  status: TaskStatus;
  dueAt?: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function isTaskStatus(value: unknown): value is TaskStatus {
  return value === 'pending' || value === 'in_execution' || value === 'closed';
}

export function getTaskStatusLabel(status: TaskStatus): string {
  switch (status) {
    case 'in_execution':
      return 'En ejecución';
    case 'closed':
      return 'Cerrado';
    default:
      return 'Pendiente';
  }
}

export function resolveTaskStatusAndCompleted(input: {
  status?: TaskStatus;
  completed?: boolean;
  currentStatus?: TaskStatus;
  currentCompleted?: boolean;
}): { status: TaskStatus; completed: boolean } {
  if (input.status !== undefined) {
    return {
      status: input.status,
      completed: input.status === 'closed',
    };
  }

  if (input.completed !== undefined) {
    const currentStatus = input.currentStatus ?? 'pending';
    return {
      completed: input.completed,
      status: input.completed
        ? 'closed'
        : currentStatus === 'closed'
          ? 'pending'
          : currentStatus,
    };
  }

  const status = input.currentStatus ?? 'pending';
  return {
    status,
    completed: input.currentCompleted ?? status === 'closed',
  };
}

export function normalizeTask(raw: Partial<Task> & { categoryId?: string }): Task {
  const categoryIds = Array.isArray(raw.categoryIds)
    ? raw.categoryIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
    : raw.categoryId
      ? [raw.categoryId]
      : [];

  const { status, completed } = resolveTaskStatusAndCompleted({
    status: isTaskStatus(raw.status) ? raw.status : undefined,
    completed: raw.completed,
    currentStatus: raw.completed ? 'closed' : 'pending',
    currentCompleted: Boolean(raw.completed),
  });

  return {
    id: raw.id ?? createId(),
    title: raw.title ?? '',
    description: raw.description,
    status,
    completed,
    categoryIds,
    dueAt: raw.dueAt,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
  };
}

export function getTaskSemaphore(task: Task, now = new Date()): TaskSemaphore {
  if (task.completed) {
    return 'done';
  }

  if (!task.dueAt) {
    return 'none';
  }

  const diff = new Date(task.dueAt).getTime() - now.getTime();

  if (diff < 0) {
    return 'red';
  }

  if (diff <= DAY_MS) {
    return 'yellow';
  }

  return 'green';
}

export function getSemaphoreLabel(status: TaskSemaphore): string {
  switch (status) {
    case 'red':
      return 'Vencida';
    case 'yellow':
      return 'Por vencer';
    case 'green':
      return 'A tiempo';
    case 'done':
      return 'Completada';
    default:
      return 'Sin fecha';
  }
}

export function formatDueAt(dueAt?: string): string {
  if (!dueAt) {
    return '';
  }

  return new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dueAt));
}

export function toDatetimeLocalValue(iso?: string): string {
  if (!iso) {
    return '';
  }

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const pad = (value: number) => value.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDatetimeLocalValue(value: string): string | undefined {
  if (!value.trim()) {
    return undefined;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return date.toISOString();
}

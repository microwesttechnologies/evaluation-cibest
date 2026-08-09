export interface Task {
  id: string;
  title: string;
  description?: string;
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
  dueAt?: string;
};

export type TaskUpdateInput = {
  title?: string;
  description?: string;
  categoryIds?: string[];
  completed?: boolean;
  dueAt?: string | null;
};

export type TaskSemaphore = 'none' | 'green' | 'yellow' | 'red' | 'done';

const DAY_MS = 24 * 60 * 60 * 1000;

export function normalizeTask(raw: Partial<Task> & { categoryId?: string }): Task {
  const categoryIds = Array.isArray(raw.categoryIds)
    ? raw.categoryIds.filter((id): id is string => typeof id === 'string' && id.length > 0)
    : raw.categoryId
      ? [raw.categoryId]
      : [];

  return {
    id: raw.id ?? crypto.randomUUID(),
    title: raw.title ?? '',
    description: raw.description,
    completed: Boolean(raw.completed),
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

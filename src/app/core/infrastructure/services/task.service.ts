import { Injectable, inject, signal } from '@angular/core';

import { STORAGE_GATEWAY, StorageGateway } from '../../domain/gateways/storage.gateway';
import { TaskGateway } from '../../domain/gateways/task.gateway';
import {
  Task,
  TaskCreateInput,
  TaskUpdateInput,
  normalizeTask,
  resolveTaskStatusAndCompleted,
} from '../../domain/models/task.model';
import { createId } from '../../domain/utils/id';
import { STORAGE_KEYS } from '../config/storage-keys';

@Injectable()
export class TaskService extends TaskGateway {
  private readonly storage = inject<StorageGateway>(STORAGE_GATEWAY);
  private readonly tasksSignal = signal<Task[]>(this.loadTasks());

  readonly tasks = this.tasksSignal.asReadonly();

  getTasks(): Task[] {
    return this.tasksSignal();
  }

  getTaskById(id: string): Task | undefined {
    return this.tasksSignal().find((task) => task.id === id);
  }

  getByCategory(categoryId: string | 'all'): Task[] {
    const tasks = this.tasksSignal();
    if (categoryId === 'all') {
      return tasks;
    }
    return tasks.filter((task) => task.categoryIds.includes(categoryId));
  }

  create(input: TaskCreateInput): Task {
    const now = new Date().toISOString();
    const { status, completed } = resolveTaskStatusAndCompleted({
      status: input.status ?? 'pending',
    });
    const task: Task = {
      id: createId(),
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      status,
      completed,
      categoryIds: [...(input.categoryIds ?? [])],
      dueAt: input.dueAt,
      createdAt: now,
      updatedAt: now,
    };

    this.persist([task, ...this.tasksSignal()]);
    return task;
  }

  update(id: string, input: TaskUpdateInput): Task | undefined {
    const tasks = this.tasksSignal();
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      return undefined;
    }

    const current = tasks[index];
    const { status, completed } = resolveTaskStatusAndCompleted({
      status: input.status,
      completed: input.completed,
      currentStatus: current.status,
      currentCompleted: current.completed,
    });
    const updated: Task = {
      ...current,
      title: input.title !== undefined ? input.title.trim() : current.title,
      description:
        input.description !== undefined
          ? input.description.trim() || undefined
          : current.description,
      status,
      completed,
      categoryIds:
        input.categoryIds !== undefined ? [...input.categoryIds] : current.categoryIds,
      dueAt:
        input.dueAt === null
          ? undefined
          : input.dueAt !== undefined
            ? input.dueAt
            : current.dueAt,
      updatedAt: new Date().toISOString(),
    };

    const next = [...tasks];
    next[index] = updated;
    this.persist(next);
    return updated;
  }

  toggleComplete(id: string): Task | undefined {
    const task = this.getTaskById(id);
    if (!task) {
      return undefined;
    }
    return this.update(id, { completed: !task.completed });
  }

  delete(id: string): void {
    this.persist(this.tasksSignal().filter((task) => task.id !== id));
  }

  clearCategoryFromTasks(categoryId: string): void {
    const next = this.tasksSignal().map((task) => {
      if (!task.categoryIds.includes(categoryId)) {
        return task;
      }
      return {
        ...task,
        categoryIds: task.categoryIds.filter((id) => id !== categoryId),
        updatedAt: new Date().toISOString(),
      };
    });
    this.persist(next);
  }

  private loadTasks(): Task[] {
    const stored = this.storage.get<Array<Partial<Task> & { categoryId?: string }>>(
      STORAGE_KEYS.tasks
    );
    if (!stored) {
      return [];
    }
    return stored.map((item) => normalizeTask(item));
  }

  private persist(tasks: Task[]): void {
    this.tasksSignal.set(tasks);
    this.storage.set(STORAGE_KEYS.tasks, tasks);
  }
}

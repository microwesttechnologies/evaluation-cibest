import { Injectable, inject, signal } from '@angular/core';

import { STORAGE_KEYS } from '../../../core/config/storage-keys';
import { StorageService } from '../../../core/services/storage.service';
import { TaskReminderService } from '../../../core/services/task-reminder.service';
import {
  Task,
  TaskCreateInput,
  TaskUpdateInput,
  normalizeTask,
} from '../models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly storage = inject(StorageService);
  private readonly reminders = inject(TaskReminderService);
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
    const task: Task = {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      completed: false,
      categoryIds: [...(input.categoryIds ?? [])],
      dueAt: input.dueAt,
      createdAt: now,
      updatedAt: now,
    };

    this.persist([task, ...this.tasksSignal()]);
    void this.reminders.syncTask(task);
    return task;
  }

  update(id: string, input: TaskUpdateInput): Task | undefined {
    const tasks = this.tasksSignal();
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      return undefined;
    }

    const current = tasks[index];
    const updated: Task = {
      ...current,
      title: input.title !== undefined ? input.title.trim() : current.title,
      description:
        input.description !== undefined
          ? input.description.trim() || undefined
          : current.description,
      completed: input.completed !== undefined ? input.completed : current.completed,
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
    void this.reminders.syncTask(updated);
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
    void this.reminders.cancelTask(id);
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

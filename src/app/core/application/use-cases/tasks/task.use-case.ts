import { Injectable, inject } from '@angular/core';

import { TASK_GATEWAY, TaskGateway } from '../../../domain/gateways/task.gateway';
import {
  Task,
  TaskCreateInput,
  TaskUpdateInput,
} from '../../../domain/models/task.model';
import { SyncTaskRemindersUseCase } from '../reminders/sync-task-reminders.use-case';

@Injectable({ providedIn: 'root' })
export class TaskUseCase {
  private readonly tasks = inject<TaskGateway>(TASK_GATEWAY);
  private readonly reminders = inject(SyncTaskRemindersUseCase);

  readonly list = this.tasks.tasks;

  getTasks(): Task[] {
    return this.tasks.getTasks();
  }

  getTaskById(id: string): Task | undefined {
    return this.tasks.getTaskById(id);
  }

  getByCategory(categoryId: string | 'all'): Task[] {
    return this.tasks.getByCategory(categoryId);
  }

  create(input: TaskCreateInput): Task {
    const task = this.tasks.create(input);
    void this.reminders.syncTask(task);
    return task;
  }

  update(id: string, input: TaskUpdateInput): Task | undefined {
    const updated = this.tasks.update(id, input);
    if (updated) {
      void this.reminders.syncTask(updated);
    }
    return updated;
  }

  toggleComplete(id: string): Task | undefined {
    const updated = this.tasks.toggleComplete(id);
    if (updated) {
      void this.reminders.syncTask(updated);
    }
    return updated;
  }

  delete(id: string): void {
    void this.reminders.cancelTask(id);
    this.tasks.delete(id);
  }

  clearCategoryFromTasks(categoryId: string): void {
    this.tasks.clearCategoryFromTasks(categoryId);
  }
}

import { InjectionToken, Signal } from '@angular/core';

import {
  Task,
  TaskCreateInput,
  TaskUpdateInput,
} from '../models/task.model';

export abstract class TaskGateway {
  abstract readonly tasks: Signal<Task[]>;

  abstract getTasks(): Task[];
  abstract getTaskById(id: string): Task | undefined;
  abstract getByCategory(categoryId: string | 'all'): Task[];
  abstract create(input: TaskCreateInput): Task;
  abstract update(id: string, input: TaskUpdateInput): Task | undefined;
  abstract toggleComplete(id: string): Task | undefined;
  abstract delete(id: string): void;
  abstract clearCategoryFromTasks(categoryId: string): void;
}

export const TASK_GATEWAY = new InjectionToken<TaskGateway>('TASK_GATEWAY');

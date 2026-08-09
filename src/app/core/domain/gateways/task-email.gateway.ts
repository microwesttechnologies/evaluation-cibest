import { InjectionToken } from '@angular/core';

import { Task } from '../models/task.model';

export abstract class TaskEmailGateway {
  abstract notifyForTask(task: Task, now?: Date): Promise<void>;
  abstract clearForTask(taskId: string): void;
}

export const TASK_EMAIL_GATEWAY = new InjectionToken<TaskEmailGateway>(
  'TASK_EMAIL_GATEWAY'
);

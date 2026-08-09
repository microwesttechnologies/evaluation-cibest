import { Injectable, inject } from '@angular/core';

import { Task } from '../../../domain/models/task.model';
import { TaskReminderService } from '../../../infrastructure/services/task-reminder.service';

@Injectable({ providedIn: 'root' })
export class SyncTaskRemindersUseCase {
  private readonly reminders = inject(TaskReminderService);

  syncAll(tasks: Task[]): Promise<void> {
    return this.reminders.syncAll(tasks);
  }

  syncTask(task: Task): Promise<void> {
    return this.reminders.syncTask(task);
  }

  cancelTask(taskId: string): Promise<void> {
    return this.reminders.cancelTask(taskId);
  }

  checkOverdue(tasks: Task[]): Promise<void> {
    return this.reminders.checkOverdue(tasks);
  }
}

import { Injectable, inject } from '@angular/core';

import {
  NOTIFICATION_GATEWAY,
  NotificationGateway,
} from '../../domain/gateways/notification.gateway';
import {
  PREFERENCES_GATEWAY,
  PreferencesGateway,
} from '../../domain/gateways/preferences.gateway';
import { STORAGE_GATEWAY, StorageGateway } from '../../domain/gateways/storage.gateway';
import {
  TASK_EMAIL_GATEWAY,
  TaskEmailGateway,
} from '../../domain/gateways/task-email.gateway';
import { CordovaLocalNotification } from '../../domain/models/cordova-local-notification.model';
import { ReminderKind } from '../../domain/models/task-reminder.model';
import { Task, formatDueAt } from '../../domain/models/task.model';
import { STORAGE_KEYS } from '../config/storage-keys';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

type SentMap = Record<string, string>;

const KIND_CODE: Record<ReminderKind, number> = {
  day: 1,
  halfHour: 2,
  fifteen: 3,
  overdue: 4,
};

@Injectable({ providedIn: 'root' })
export class TaskReminderService {
  private readonly notifications = inject<NotificationGateway>(NOTIFICATION_GATEWAY);
  private readonly preferences = inject<PreferencesGateway>(PREFERENCES_GATEWAY);
  private readonly overdueEmail = inject<TaskEmailGateway>(TASK_EMAIL_GATEWAY);
  private readonly storage = inject<StorageGateway>(STORAGE_GATEWAY);
  private syncing = false;

  async syncAll(tasks: Task[]): Promise<void> {
    if (this.syncing) {
      return;
    }
    this.syncing = true;
    try {
      for (const task of tasks) {
        await this.syncTask(task);
      }
    } finally {
      this.syncing = false;
    }
  }

  async syncTask(task: Task): Promise<void> {
    await this.cancelTask(task.id);

    if (task.completed || !task.dueAt) {
      this.overdueEmail.clearForTask(task.id);
      this.clearOverduePush(task.id);
      return;
    }

    const prefs = this.preferences.preferences();
    if (!prefs.dueRemindersEnabled) {
      return;
    }

    const dueAt = new Date(task.dueAt);
    if (Number.isNaN(dueAt.getTime())) {
      return;
    }

    const now = Date.now();
    const dueLabel = formatDueAt(task.dueAt);

    if (prefs.pushEnabled) {
      const candidates: Array<{ kind: ReminderKind; at: Date; text: string }> = [
        {
          kind: 'day',
          at: new Date(dueAt.getTime() - DAY_MS),
          text: `"${task.title}" vence en 1 día (${dueLabel}).`,
        },
        {
          kind: 'halfHour',
          at: new Date(dueAt.getTime() - 30 * MINUTE_MS),
          text: `"${task.title}" vence en 30 minutos.`,
        },
        {
          kind: 'fifteen',
          at: new Date(dueAt.getTime() - 15 * MINUTE_MS),
          text: `"${task.title}" vence en 15 minutos.`,
        },
        {
          kind: 'overdue',
          at: dueAt,
          text: `"${task.title}" ya venció. Revísala en Manager Task.`,
        },
      ];

      const scheduled = candidates
        .filter((item) => item.at.getTime() > now + 5_000)
        .map((item) => this.buildNotification(task, item.kind, item.at, item.text));

      await this.notifications.schedule(scheduled);
    }

    if (dueAt.getTime() <= now) {
      await this.emitOverdueAlerts(task, new Date(now));
    } else if (dueAt.getTime() - now <= 30 * MINUTE_MS) {
      await this.overdueEmail.notifyForTask(task, new Date(now));
    }
  }

  async cancelTask(taskId: string): Promise<void> {
    const ids = (Object.keys(KIND_CODE) as ReminderKind[]).map((kind) =>
      this.notificationId(taskId, kind)
    );
    await this.notifications.cancel(ids);
  }

  async checkOverdue(tasks: Task[]): Promise<void> {
    const now = new Date();
    if (!this.preferences.preferences().dueRemindersEnabled) {
      return;
    }

    for (const task of tasks) {
      if (task.completed || !task.dueAt) {
        continue;
      }

      const dueMs = new Date(task.dueAt).getTime();
      if (Number.isNaN(dueMs)) {
        continue;
      }

      const remaining = dueMs - now.getTime();
      if (remaining <= 30 * MINUTE_MS && remaining > 0) {
        await this.overdueEmail.notifyForTask(task, now);
      }

      if (remaining <= 0) {
        await this.emitOverdueAlerts(task, now);
      }
    }
  }

  private async emitOverdueAlerts(task: Task, now: Date): Promise<void> {
    const prefs = this.preferences.preferences();

    if (prefs.pushEnabled && !this.wasOverduePushSent(task.id, task.dueAt!)) {
      await this.notifications.schedule([
        this.buildNotification(
          task,
          'overdue',
          new Date(now.getTime() + 1_500),
          `"${task.title}" ya venció. Revísala en Manager Task.`
        ),
      ]);
      this.markOverduePushSent(task.id, task.dueAt!);
    }

    await this.overdueEmail.notifyForTask(task, now);
  }

  private buildNotification(
    task: Task,
    kind: ReminderKind,
    at: Date,
    text: string
  ): CordovaLocalNotification {
    return {
      id: this.notificationId(task.id, kind),
      title: kind === 'overdue' ? 'Tarea vencida' : 'Recordatorio de tarea',
      text,
      trigger: { at },
      foreground: true,
      wakeup: true,
      launch: true,
      silent: false,
      data: { taskId: task.id, kind },
      androidChannelId: 'manager_task_reminders',
      androidChannelName: 'Recordatorios',
      androidChannelDescription: 'Avisos de vencimiento de tareas',
      androidChannelImportance: 4,
      androidChannelEnableVibration: true,
    };
  }

  private notificationId(taskId: string, kind: ReminderKind): number {
    let hash = 0;
    for (let i = 0; i < taskId.length; i += 1) {
      hash = (hash * 31 + taskId.charCodeAt(i)) | 0;
    }
    const base = Math.abs(hash) % 100_000_000;
    return base * 10 + KIND_CODE[kind];
  }

  private wasOverduePushSent(taskId: string, dueAt: string): boolean {
    return this.loadOverduePushes()[taskId] === dueAt;
  }

  private markOverduePushSent(taskId: string, dueAt: string): void {
    const map = this.loadOverduePushes();
    map[taskId] = dueAt;
    this.storage.set(STORAGE_KEYS.overduePushes, map);
  }

  private clearOverduePush(taskId: string): void {
    const map = this.loadOverduePushes();
    if (!(taskId in map)) {
      return;
    }
    delete map[taskId];
    this.storage.set(STORAGE_KEYS.overduePushes, map);
  }

  private loadOverduePushes(): SentMap {
    return this.storage.get<SentMap>(STORAGE_KEYS.overduePushes) ?? {};
  }
}

import { Injectable, inject } from '@angular/core';

import { formatDueAt, Task } from '../../features/task/models/task.model';
import { STORAGE_KEYS } from '../config/storage-keys';
import { AuthService } from './auth.service';
import { PreferencesService } from './preferences.service';
import { StorageService } from './storage.service';

export type TaskEmailKind = 'halfHour' | 'overdue';

type SentMailMap = Record<string, string>;

const MINUTE_MS = 60 * 1000;

@Injectable({
  providedIn: 'root',
})
export class OverdueEmailService {
  private readonly storage = inject(StorageService);
  private readonly preferences = inject(PreferencesService);
  private readonly auth = inject(AuthService);

  async notifyForTask(task: Task, now = new Date()): Promise<void> {
    if (!this.preferences.preferences().emailAlertsEnabled) {
      return;
    }
    if (task.completed || !task.dueAt) {
      return;
    }

    const dueMs = new Date(task.dueAt).getTime();
    if (Number.isNaN(dueMs)) {
      return;
    }

    const nowMs = now.getTime();
    const halfHourMark = dueMs - 30 * MINUTE_MS;

    if (nowMs >= halfHourMark && nowMs < dueMs) {
      await this.send(task, 'halfHour', task.dueAt);
    }

    if (nowMs >= dueMs) {
      await this.send(task, 'overdue', task.dueAt);
    }
  }

  /** @deprecated use notifyForTask */
  async notifyIfOverdue(task: Task, now = new Date()): Promise<boolean> {
    const before = this.loadSent();
    await this.notifyForTask(task, now);
    const after = this.loadSent();
    return Object.keys(after).length > Object.keys(before).length;
  }

  clearForTask(taskId: string): void {
    const map = this.loadSent();
    let changed = false;
    for (const key of Object.keys(map)) {
      if (key.startsWith(`${taskId}:`)) {
        delete map[key];
        changed = true;
      }
    }
    if (changed) {
      this.storage.set(STORAGE_KEYS.overdueEmails, map);
    }
  }

  private async send(
    task: Task,
    kind: TaskEmailKind,
    dueAt: string
  ): Promise<boolean> {
    const key = this.storageKey(task.id, kind);
    if (this.loadSent()[key] === dueAt) {
      return false;
    }

    const email = this.auth.user()?.email?.trim();
    if (!email) {
      return false;
    }

    const dueLabel = formatDueAt(dueAt);
    const subject =
      kind === 'halfHour'
        ? `Manager Task: "${task.title}" vence en 30 minutos`
        : `Manager Task: "${task.title}" ya venció`;

    const intro =
      kind === 'halfHour'
        ? `Tu tarea "${task.title}" vence en 30 minutos.`
        : `Tu tarea "${task.title}" venció.`;

    const message = [
      `Hola,`,
      ``,
      intro,
      `Fecha límite: ${dueLabel}.`,
      task.description ? `Detalle: ${task.description}` : '',
      ``,
      `Ábrela en Manager Task para completarla o actualizar la fecha.`,
      ``,
      `— Manager Task`,
    ]
      .filter((line) => line !== '')
      .join('\n');

    try {
      const response = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(email)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: subject,
            message,
            _template: 'box',
            _captcha: 'false',
            from: 'Manager Task',
          }),
        }
      );

      if (!response.ok) {
        return false;
      }

      const map = this.loadSent();
      map[key] = dueAt;
      this.storage.set(STORAGE_KEYS.overdueEmails, map);
      return true;
    } catch {
      return false;
    }
  }

  private storageKey(taskId: string, kind: TaskEmailKind): string {
    return `${taskId}:${kind}`;
  }

  private loadSent(): SentMailMap {
    return this.storage.get<SentMailMap>(STORAGE_KEYS.overdueEmails) ?? {};
  }
}

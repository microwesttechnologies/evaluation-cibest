import { Injectable, inject } from '@angular/core';

import { AUTH_GATEWAY, AuthGateway } from '../../domain/gateways/auth.gateway';
import {
  PREFERENCES_GATEWAY,
  PreferencesGateway,
} from '../../domain/gateways/preferences.gateway';
import { STORAGE_GATEWAY, StorageGateway } from '../../domain/gateways/storage.gateway';
import { TaskEmailGateway } from '../../domain/gateways/task-email.gateway';
import { formatDueAt, Task } from '../../domain/models/task.model';
import { TaskEmailKind } from '../../domain/models/task-reminder.model';
import {
  buildTaskReminderEmailHtml,
  buildTaskReminderEmailText,
} from '../config/email-brand.template';
import { STORAGE_KEYS } from '../config/storage-keys';

type SentMailMap = Record<string, string>;

const MINUTE_MS = 60 * 1000;

@Injectable()
export class FormSubmitTaskEmailService extends TaskEmailGateway {
  private readonly storage = inject<StorageGateway>(STORAGE_GATEWAY);
  private readonly preferences = inject<PreferencesGateway>(PREFERENCES_GATEWAY);
  private readonly auth = inject<AuthGateway>(AUTH_GATEWAY);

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
    const tipoAviso =
      kind === 'halfHour' ? 'Vence en 30 minutos' : 'Tarea vencida';
    const subject =
      kind === 'halfHour'
        ? `Manager Task: "${task.title}" vence en 30 minutos`
        : `Manager Task: "${task.title}" ya venció`;

    const templateInput = {
      kind,
      title: task.title,
      dueLabel,
      description: task.description,
    };
    const text = buildTaskReminderEmailText(templateInput);
    const html = buildTaskReminderEmailHtml(templateInput);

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
            _template: 'box',
            _captcha: 'false',
            _html: html,
            Aplicación: 'Manager Task',
            'Tipo de aviso': tipoAviso,
            Tarea: task.title,
            'Fecha límite': dueLabel,
            Detalle: task.description?.trim() || 'Sin detalle',
            Mensaje: text,
          }),
        }
      );

      if (!response.ok) {
        console.warn(
          `[FormSubmitTaskEmail] HTTP ${response.status} al enviar aviso ${kind} de tarea ${task.id}`
        );
        return false;
      }

      const map = this.loadSent();
      map[key] = dueAt;
      this.storage.set(STORAGE_KEYS.overdueEmails, map);
      return true;
    } catch (error) {
      console.warn('[FormSubmitTaskEmail] Falló el envío de aviso', error);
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

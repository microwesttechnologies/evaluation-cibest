import { Injectable, inject } from '@angular/core';

import { LocalNotificationService } from './local-notification.service';
import { PreferencesService } from './preferences.service';
import { ProfileService } from './profile.service';

@Injectable({
  providedIn: 'root',
})
export class PushSimulationService {
  private readonly preferences = inject(PreferencesService);
  private readonly profile = inject(ProfileService);
  private readonly notifications = inject(LocalNotificationService);
  private sequence = 1;

  async sendSystemNotification(): Promise<{ shown: boolean; reason?: string }> {
    if (!this.preferences.preferences().pushEnabled) {
      return { shown: false, reason: 'Activa “Push en el dispositivo” primero' };
    }

    const granted = await this.notifications.ensurePermission();
    if (!granted) {
      return {
        shown: false,
        reason: 'Debes permitir notificaciones del sistema para la app',
      };
    }

    const plugin = await this.notifications.ensureReady();
    if (!plugin) {
      return {
        shown: false,
        reason: 'Plugin de notificaciones no disponible en este entorno',
      };
    }

    const name = this.profile.profile().displayName.trim() || 'Usuario';
    const id = Date.now() + this.sequence++;

    await this.notifications.schedule([
      {
        id,
        title: 'Manager Task',
        text: `${name}, tienes una tarea por vencer en las próximas 24 h.`,
        foreground: true,
        wakeup: true,
        silent: false,
        launch: true,
        androidChannelId: 'manager_task_reminders',
        androidChannelName: 'Recordatorios',
        androidChannelDescription: 'Avisos de tareas próximas a vencer',
        androidChannelImportance: 4,
        androidChannelEnableVibration: true,
      },
    ]);

    return { shown: true };
  }

  simulateDueReminder(): Promise<{ shown: boolean; reason?: string }> {
    return this.sendSystemNotification();
  }
}

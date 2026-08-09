import { Injectable, inject } from '@angular/core';

import {
  PREFERENCES_GATEWAY,
  PreferencesGateway,
} from '../../../domain/gateways/preferences.gateway';
import { TASK_GATEWAY, TaskGateway } from '../../../domain/gateways/task.gateway';
import { UserPreferences } from '../../../domain/models/user-preferences.model';
import { SyncTaskRemindersUseCase } from '../reminders/sync-task-reminders.use-case';

const REMINDER_PREF_KEYS: Array<keyof UserPreferences> = [
  'pushEnabled',
  'emailAlertsEnabled',
  'dueRemindersEnabled',
];

@Injectable({ providedIn: 'root' })
export class PreferencesUseCase {
  private readonly preferencesStore = inject<PreferencesGateway>(
    PREFERENCES_GATEWAY
  );
  private readonly tasks = inject<TaskGateway>(TASK_GATEWAY);
  private readonly reminders = inject(SyncTaskRemindersUseCase);

  readonly preferences = this.preferencesStore.preferences;

  update(partial: Partial<UserPreferences>): void {
    this.preferencesStore.update(partial);

    const touchesReminders = REMINDER_PREF_KEYS.some((key) => key in partial);
    if (touchesReminders) {
      void this.reminders.syncAll(this.tasks.getTasks());
    }
  }
}

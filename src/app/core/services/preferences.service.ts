import { Injectable, inject, signal } from '@angular/core';

import { STORAGE_KEYS } from '../config/storage-keys';
import { StorageService } from './storage.service';

export type UserPreferences = {
  pushEnabled: boolean;
  emailAlertsEnabled: boolean;
  dueRemindersEnabled: boolean;
  showCompletedTasks: boolean;
  compactList: boolean;
};

const DEFAULT_PREFERENCES: UserPreferences = {
  pushEnabled: true,
  emailAlertsEnabled: true,
  dueRemindersEnabled: true,
  showCompletedTasks: true,
  compactList: false,
};

@Injectable({
  providedIn: 'root',
})
export class PreferencesService {
  private readonly storage = inject(StorageService);
  private readonly preferencesSignal = signal<UserPreferences>(this.load());

  readonly preferences = this.preferencesSignal.asReadonly();

  update(partial: Partial<UserPreferences>): void {
    const next = { ...this.preferencesSignal(), ...partial };
    this.preferencesSignal.set(next);
    this.storage.set(STORAGE_KEYS.preferences, next);
  }

  private load(): UserPreferences {
    return {
      ...DEFAULT_PREFERENCES,
      ...(this.storage.get<UserPreferences>(STORAGE_KEYS.preferences) ?? {}),
    };
  }
}

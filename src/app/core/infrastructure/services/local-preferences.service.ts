import { Injectable, inject, signal } from '@angular/core';

import { PreferencesGateway } from '../../domain/gateways/preferences.gateway';
import { STORAGE_GATEWAY, StorageGateway } from '../../domain/gateways/storage.gateway';
import {
  DEFAULT_USER_PREFERENCES,
  UserPreferences,
} from '../../domain/models/user-preferences.model';
import { STORAGE_KEYS } from '../config/storage-keys';

@Injectable()
export class LocalPreferencesService extends PreferencesGateway {
  private readonly storage = inject<StorageGateway>(STORAGE_GATEWAY);
  private readonly preferencesSignal = signal<UserPreferences>(this.load());

  readonly preferences = this.preferencesSignal.asReadonly();

  update(partial: Partial<UserPreferences>): void {
    const next = { ...this.preferencesSignal(), ...partial };
    this.preferencesSignal.set(next);
    this.storage.set(STORAGE_KEYS.preferences, next);
  }

  private load(): UserPreferences {
    return {
      ...DEFAULT_USER_PREFERENCES,
      ...(this.storage.get<UserPreferences>(STORAGE_KEYS.preferences) ?? {}),
    };
  }
}

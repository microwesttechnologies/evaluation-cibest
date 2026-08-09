import { InjectionToken, Signal } from '@angular/core';

import { UserPreferences } from '../models/user-preferences.model';

export abstract class PreferencesGateway {
  abstract readonly preferences: Signal<UserPreferences>;
  abstract update(partial: Partial<UserPreferences>): void;
}

export const PREFERENCES_GATEWAY = new InjectionToken<PreferencesGateway>(
  'PREFERENCES_GATEWAY'
);

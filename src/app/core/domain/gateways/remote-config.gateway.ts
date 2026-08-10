import { InjectionToken, Signal } from '@angular/core';

export type RemoteConfigValueSource = 'remote' | 'default' | 'static' | 'local';

export abstract class RemoteConfigGateway {
  abstract readonly filterCategories: Signal<boolean>;
  abstract readonly loaded: Signal<boolean>;
  abstract readonly source: Signal<RemoteConfigValueSource>;
  abstract readonly lastError: Signal<string | null>;

  abstract init(): Promise<void>;
  abstract refresh(): Promise<void>;
}

export const REMOTE_CONFIG_GATEWAY = new InjectionToken<RemoteConfigGateway>(
  'REMOTE_CONFIG_GATEWAY'
);

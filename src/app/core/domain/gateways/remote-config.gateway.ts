import { InjectionToken, Signal } from '@angular/core';

export abstract class RemoteConfigGateway {
  abstract readonly enableTaskFilters: Signal<boolean>;
  abstract readonly loaded: Signal<boolean>;

  abstract init(): Promise<void>;
  abstract refresh(): Promise<void>;
  abstract setEnableTaskFilters(enabled: boolean): void;
}

export const REMOTE_CONFIG_GATEWAY = new InjectionToken<RemoteConfigGateway>(
  'REMOTE_CONFIG_GATEWAY'
);

import { Injectable, inject } from '@angular/core';

import {
  REMOTE_CONFIG_GATEWAY,
  RemoteConfigGateway,
} from '../../../domain/gateways/remote-config.gateway';

@Injectable({ providedIn: 'root' })
export class RemoteConfigUseCase {
  private readonly remoteConfig = inject<RemoteConfigGateway>(
    REMOTE_CONFIG_GATEWAY
  );

  readonly enableTaskFilters = this.remoteConfig.enableTaskFilters;
  readonly loaded = this.remoteConfig.loaded;

  async init(): Promise<void> {
    try {
      await this.remoteConfig.init();
    } catch (error) {
      console.warn(
        '[RemoteConfigUseCase] init falló; se usan valores por defecto',
        error
      );
    }
  }

  async refresh(): Promise<void> {
    try {
      await this.remoteConfig.refresh();
    } catch (error) {
      console.warn(
        '[RemoteConfigUseCase] refresh falló; se conservan valores previos',
        error
      );
    }
  }

  setEnableTaskFilters(enabled: boolean): void {
    this.remoteConfig.setEnableTaskFilters(enabled);
  }
}

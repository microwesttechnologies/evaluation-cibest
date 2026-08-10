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

  /** Feature flag Firebase: filter_categories */
  readonly filterCategories = this.remoteConfig.filterCategories;
  readonly loaded = this.remoteConfig.loaded;
  readonly source = this.remoteConfig.source;
  readonly lastError = this.remoteConfig.lastError;

  async init(): Promise<void> {
    await this.remoteConfig.init();
  }

  async refresh(): Promise<void> {
    await this.remoteConfig.refresh();
  }
}

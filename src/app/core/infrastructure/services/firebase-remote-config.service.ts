import { Injectable, inject, signal } from '@angular/core';

import { environment } from '../../../../environments/environment';
import { RemoteConfigGateway } from '../../domain/gateways/remote-config.gateway';
import { FirebaseAppService } from './firebase-app.service';

@Injectable()
export class FirebaseRemoteConfigService extends RemoteConfigGateway {
  private readonly firebase = inject(FirebaseAppService);
  private readonly enableTaskFiltersSignal = signal(true);
  private readonly loadedSignal = signal(false);

  readonly enableTaskFilters = this.enableTaskFiltersSignal.asReadonly();
  readonly loaded = this.loadedSignal.asReadonly();

  async init(): Promise<void> {
    try {
      await this.firebase.activateRemoteConfig();
      this.enableTaskFiltersSignal.set(
        this.firebase.getBoolean(environment.remoteConfigKeys.enableTaskFilters, true)
      );
    } catch (error) {
      console.warn(
        '[FirebaseRemoteConfig] init falló; se mantienen defaults (filtros activos)',
        error
      );
      this.enableTaskFiltersSignal.set(true);
    } finally {
      this.loadedSignal.set(true);
    }
  }

  async refresh(): Promise<void> {
    await this.init();
  }

  setEnableTaskFilters(enabled: boolean): void {
    this.enableTaskFiltersSignal.set(enabled);
  }
}

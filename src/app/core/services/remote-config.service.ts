import { Injectable, inject, signal } from '@angular/core';

import { environment } from '../../../environments/environment';
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root',
})
export class RemoteConfigService {
  private readonly firebase = inject(FirebaseService);
  private readonly enableTaskFiltersSignal = signal(true);
  private readonly loadedSignal = signal(false);

  readonly enableTaskFilters = this.enableTaskFiltersSignal.asReadonly();
  readonly loaded = this.loadedSignal.asReadonly();

  async init(): Promise<void> {
    await this.firebase.activateRemoteConfig();
    this.enableTaskFiltersSignal.set(
      this.firebase.getBoolean(environment.remoteConfigKeys.enableTaskFilters, true)
    );
    this.loadedSignal.set(true);
  }

  async refresh(): Promise<void> {
    await this.init();
  }
}

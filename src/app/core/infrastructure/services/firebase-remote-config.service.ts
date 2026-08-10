import { Injectable, OnDestroy, inject, signal } from '@angular/core';
import { Unsubscribe } from 'firebase/remote-config';

import { environment } from '../../../../environments/environment';
import {
  RemoteConfigGateway,
  RemoteConfigValueSource,
} from '../../domain/gateways/remote-config.gateway';
import { FirebaseAppService } from './firebase-app.service';

@Injectable()
export class FirebaseRemoteConfigService
  extends RemoteConfigGateway
  implements OnDestroy
{
  private readonly firebase = inject(FirebaseAppService);
  private readonly key = environment.remoteConfigKeys.filterCategories;
  private readonly filterCategoriesSignal = signal(true);
  private readonly loadedSignal = signal(false);
  private readonly sourceSignal = signal<RemoteConfigValueSource>('default');
  private readonly lastErrorSignal = signal<string | null>(null);
  private unsubscribeRealtime: Unsubscribe | null = null;
  private listening = false;

  readonly filterCategories = this.filterCategoriesSignal.asReadonly();
  readonly loaded = this.loadedSignal.asReadonly();
  readonly source = this.sourceSignal.asReadonly();
  readonly lastError = this.lastErrorSignal.asReadonly();

  async init(): Promise<void> {
    try {
      await this.firebase.activateRemoteConfig();
      this.applyCurrentValue();
      this.lastErrorSignal.set(null);
      this.startRealtimeListener();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error al obtener Remote Config';
      console.error('[RemoteConfig] fetch/activate falló', error);
      this.applyCurrentValue();
      this.lastErrorSignal.set(message);
    } finally {
      this.loadedSignal.set(true);
    }
  }

  async refresh(): Promise<void> {
    this.loadedSignal.set(false);
    await this.init();
  }

  ngOnDestroy(): void {
    this.unsubscribeRealtime?.();
    this.unsubscribeRealtime = null;
    this.listening = false;
  }

  private startRealtimeListener(): void {
    if (this.listening) {
      return;
    }

    this.listening = true;
    this.unsubscribeRealtime = this.firebase.listenForConfigUpdates(
      async (update) => {
        if (!update.getUpdatedKeys().has(this.key)) {
          return;
        }

        try {
          await this.firebase.activateFetchedConfig();
          this.applyCurrentValue();
          this.lastErrorSignal.set(null);
          console.info(
            `[RemoteConfig] realtime ${this.key}=${this.filterCategoriesSignal()} source=${this.sourceSignal()}`
          );
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : 'Error al activar Remote Config en tiempo real';
          console.error('[RemoteConfig] realtime activate falló', error);
          this.lastErrorSignal.set(message);
        }
      },
      (error) => {
        console.error('[RemoteConfig] listener realtime falló', error);
        this.lastErrorSignal.set(error.message);
      }
    );
  }

  private applyCurrentValue(): void {
    const value = this.firebase.getBoolean(this.key, true);
    const source = this.firebase.getSource(this.key);
    this.filterCategoriesSignal.set(value);
    this.sourceSignal.set(source);
    console.info(
      `[RemoteConfig] ${this.key}=${value} source=${source} fetch=${this.firebase.lastFetchStatus}`
    );
  }
}

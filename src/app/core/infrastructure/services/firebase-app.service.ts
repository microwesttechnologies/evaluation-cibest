import { Injectable } from '@angular/core';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  browserLocalPersistence,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';
import {
  ConfigUpdate,
  RemoteConfig,
  Unsubscribe,
  ValueSource,
  activate,
  fetchAndActivate,
  getRemoteConfig,
  getValue,
  onConfigUpdate,
} from 'firebase/remote-config';

import { environment } from '../../../../environments/environment';

@Injectable()
export class FirebaseAppService {
  readonly app: FirebaseApp;
  readonly auth: Auth;
  readonly remoteConfig: RemoteConfig;

  constructor() {
    this.app = getApps().length ? getApp() : initializeApp(environment.firebase);
    this.auth = this.createAuth(this.app);
    this.auth.languageCode = 'es';
    this.remoteConfig = getRemoteConfig(this.app);
    this.remoteConfig.settings.minimumFetchIntervalMillis = environment.production
      ? 12 * 60 * 60 * 1000
      : 0;
    this.remoteConfig.defaultConfig = {
      [environment.remoteConfigKeys.filterCategories]: 'true',
    };
  }

  async activateRemoteConfig(): Promise<boolean> {
    return fetchAndActivate(this.remoteConfig);
  }

  async activateFetchedConfig(): Promise<boolean> {
    return activate(this.remoteConfig);
  }

  listenForConfigUpdates(
    onUpdate: (update: ConfigUpdate) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    return onConfigUpdate(this.remoteConfig, {
      next: onUpdate,
      error: (error) => onError?.(error),
      complete: () => undefined,
    });
  }

  getBoolean(key: string, fallback = true): boolean {
    try {
      return getValue(this.remoteConfig, key).asBoolean();
    } catch {
      return fallback;
    }
  }

  getSource(key: string): ValueSource {
    try {
      return getValue(this.remoteConfig, key).getSource();
    } catch {
      return 'static';
    }
  }

  get lastFetchStatus(): string {
    return this.remoteConfig.lastFetchStatus;
  }

  private createAuth(app: FirebaseApp): Auth {
    try {
      return initializeAuth(app, {
        persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      });
    } catch {
      return getAuth(app);
    }
  }
}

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
  RemoteConfig,
  fetchAndActivate,
  getRemoteConfig,
  getValue,
} from 'firebase/remote-config';

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FirebaseService {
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
      [environment.remoteConfigKeys.enableTaskFilters]: 'true',
    };
  }

  async activateRemoteConfig(): Promise<void> {
    try {
      await fetchAndActivate(this.remoteConfig);
    } catch {
    }
  }

  getBoolean(key: string, fallback = true): boolean {
    try {
      return getValue(this.remoteConfig, key).asBoolean();
    } catch {
      return fallback;
    }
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

import { Injectable } from '@angular/core';

import { NotificationGateway } from '../../domain/gateways/notification.gateway';
import {
  CordovaLocalNotification,
  CordovaLocalNotificationPlugin,
} from '../../domain/models/cordova-local-notification.model';

@Injectable()
export class CordovaNotificationService extends NotificationGateway {
  async ensureReady(): Promise<CordovaLocalNotificationPlugin | null> {
    await this.whenDeviceReady();
    return window.cordova?.plugins?.notification?.local ?? null;
  }

  async ensurePermission(): Promise<boolean> {
    const plugin = await this.ensureReady();
    if (!plugin) {
      return false;
    }

    return new Promise((resolve) => {
      plugin.hasPermission((hasIt) => {
        if (hasIt) {
          resolve(true);
          return;
        }
        plugin.requestPermission((granted) => resolve(Boolean(granted)));
      });
    });
  }

  async schedule(notifications: CordovaLocalNotification[]): Promise<void> {
    if (!notifications.length) {
      return;
    }

    const plugin = await this.ensureReady();
    if (!plugin) {
      console.warn(
        '[CordovaNotification] schedule omitido: plugin no disponible (típico en web)'
      );
      return;
    }

    const granted = await this.ensurePermission();
    if (!granted) {
      console.warn('[CordovaNotification] schedule omitido: permiso denegado');
      return;
    }

    await new Promise<void>((resolve) => {
      plugin.schedule(notifications, () => resolve());
      setTimeout(() => resolve(), 400);
    });
  }

  async cancel(ids: number[]): Promise<void> {
    if (!ids.length) {
      return;
    }

    const plugin = await this.ensureReady();
    if (!plugin) {
      return;
    }

    await new Promise<void>((resolve) => {
      plugin.cancel(ids, () => resolve());
      setTimeout(() => resolve(), 300);
    });
  }

  private whenDeviceReady(): Promise<void> {
    return new Promise((resolve) => {
      if (!window.cordova) {
        resolve();
        return;
      }
      document.addEventListener('deviceready', () => resolve(), false);
    });
  }
}

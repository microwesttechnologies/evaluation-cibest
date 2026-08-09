import { InjectionToken } from '@angular/core';

import {
  CordovaLocalNotification,
  CordovaLocalNotificationPlugin,
} from '../models/cordova-local-notification.model';

export abstract class NotificationGateway {
  abstract ensureReady(): Promise<CordovaLocalNotificationPlugin | null>;
  abstract ensurePermission(): Promise<boolean>;
  abstract schedule(notifications: CordovaLocalNotification[]): Promise<void>;
  abstract cancel(ids: number[]): Promise<void>;
}

export const NOTIFICATION_GATEWAY = new InjectionToken<NotificationGateway>(
  'NOTIFICATION_GATEWAY'
);

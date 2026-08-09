export type CordovaNotificationTrigger = {
  at?: Date;
  in?: number;
  unit?: 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';
};

export type CordovaLocalNotification = {
  id: number;
  title: string;
  text: string;
  foreground?: boolean;
  silent?: boolean;
  launch?: boolean;
  sound?: string | boolean;
  vibrate?: boolean;
  wakeup?: boolean;
  trigger?: CordovaNotificationTrigger;
  data?: unknown;
  channelId?: string;
  androidChannelId?: string;
  androidChannelName?: string;
  androidChannelDescription?: string;
  androidChannelImportance?: number;
  androidChannelEnableVibration?: boolean;
};

export type CordovaLocalNotificationPlugin = {
  schedule: (
    options: CordovaLocalNotification | CordovaLocalNotification[],
    callback?: () => void,
    scope?: unknown
  ) => void;
  cancel: (
    ids: number | number[],
    callback?: () => void,
    scope?: unknown
  ) => void;
  clear: (
    ids: number | number[],
    callback?: () => void,
    scope?: unknown
  ) => void;
  requestPermission: (
    callback: (granted: boolean) => void,
    scope?: unknown
  ) => void;
  hasPermission: (
    callback: (granted: boolean) => void,
    scope?: unknown
  ) => void;
};

declare global {
  interface Window {
    cordova?: {
      plugins?: {
        notification?: {
          local?: CordovaLocalNotificationPlugin;
        };
      };
    };
  }
}

export {};

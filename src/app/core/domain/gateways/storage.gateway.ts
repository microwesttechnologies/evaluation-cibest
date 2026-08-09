import { InjectionToken } from '@angular/core';

export abstract class StorageGateway {
  abstract get<T>(key: string): T | null;
  abstract set<T>(key: string, value: T): void;
  abstract remove(key: string): void;
}

export const STORAGE_GATEWAY = new InjectionToken<StorageGateway>('STORAGE_GATEWAY');

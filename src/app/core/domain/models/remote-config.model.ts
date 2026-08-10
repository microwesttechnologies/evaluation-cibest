export type RemoteConfigValueSource = 'remote' | 'default' | 'static' | 'local';

export type RemoteConfigFetchStatus =
  | 'no-fetch-yet'
  | 'success'
  | 'failure'
  | 'throttle'
  | 'unknown';

export interface RemoteConfigFlagState {
  enabled: boolean;
  source: RemoteConfigValueSource;
  fetchStatus: RemoteConfigFetchStatus;
  lastError: string | null;
  fetchedAt: number | null;
}

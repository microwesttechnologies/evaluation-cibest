import { Injectable, computed, inject, signal } from '@angular/core';
import { User } from 'firebase/auth';

import { STORAGE_KEYS } from '../config/storage-keys';
import { UserProfileData } from '../models/user-profile.model';
import { AuthService } from './auth.service';
import { FirebaseService } from './firebase.service';
import { StorageService } from './storage.service';

const EMPTY_PROFILE: UserProfileData = {
  displayName: '',
  phone: '',
  jobTitle: '',
};

type ProfilesMap = Record<string, UserProfileData>;

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private readonly storage = inject(StorageService);
  private readonly auth = inject(AuthService);
  private readonly firebase = inject(FirebaseService);
  private readonly profilesSignal = signal<ProfilesMap>(this.loadAll());

  readonly profile = computed<UserProfileData>(() => {
    const user = this.auth.user() ?? this.firebase.auth.currentUser;
    if (!user) {
      return EMPTY_PROFILE;
    }

    const saved = this.profilesSignal()[user.uid];
    return this.normalize({
      ...EMPTY_PROFILE,
      ...saved,
      displayName: saved?.displayName || user.displayName || '',
    });
  });

  save(partial: Partial<UserProfileData>, userOverride?: User | null): UserProfileData {
    const user =
      userOverride ?? this.auth.user() ?? this.firebase.auth.currentUser;
    if (!user) {
      throw new Error('No hay sesión activa');
    }

    return this.saveForUid(user.uid, {
      displayName: user.displayName || '',
      ...partial,
    });
  }

  saveForUid(uid: string, partial: Partial<UserProfileData>): UserProfileData {
    const current = this.normalize({
      ...EMPTY_PROFILE,
      ...(this.profilesSignal()[uid] ?? {}),
    });

    const next = this.normalize({
      ...current,
      ...partial,
    });

    const map = {
      ...this.profilesSignal(),
      [uid]: next,
    };
    this.profilesSignal.set(map);
    this.storage.set(STORAGE_KEYS.profiles, map);
    return next;
  }

  private loadAll(): ProfilesMap {
    const raw = this.storage.get<ProfilesMap>(STORAGE_KEYS.profiles) ?? {};
    const normalized: ProfilesMap = {};
    for (const [uid, value] of Object.entries(raw)) {
      normalized[uid] = this.normalize(value);
    }
    return normalized;
  }

  private normalize(value: Partial<UserProfileData> | null | undefined): UserProfileData {
    return {
      displayName: String(value?.displayName ?? '').trim(),
      phone: String(value?.phone ?? '').trim(),
      jobTitle: String(value?.jobTitle ?? '').trim(),
    };
  }
}

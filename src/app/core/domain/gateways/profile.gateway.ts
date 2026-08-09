import { InjectionToken, Signal } from '@angular/core';
import { User } from 'firebase/auth';

import { UserProfileData } from '../models/user-profile.model';

export abstract class ProfileGateway {
  abstract readonly profile: Signal<UserProfileData>;

  abstract save(
    partial: Partial<UserProfileData>,
    userOverride?: User | null
  ): UserProfileData;

  abstract saveForUid(
    uid: string,
    partial: Partial<UserProfileData>
  ): UserProfileData;
}

export const PROFILE_GATEWAY = new InjectionToken<ProfileGateway>(
  'PROFILE_GATEWAY'
);

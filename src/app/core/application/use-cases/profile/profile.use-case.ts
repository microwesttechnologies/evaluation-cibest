import { Injectable, inject } from '@angular/core';
import { User } from 'firebase/auth';

import { AUTH_GATEWAY, AuthGateway } from '../../../domain/gateways/auth.gateway';
import { PROFILE_GATEWAY, ProfileGateway } from '../../../domain/gateways/profile.gateway';
import { UserProfileData } from '../../../domain/models/user-profile.model';

@Injectable({ providedIn: 'root' })
export class ProfileUseCase {
  private readonly profiles = inject<ProfileGateway>(PROFILE_GATEWAY);
  private readonly auth = inject<AuthGateway>(AUTH_GATEWAY);

  readonly profile = this.profiles.profile;

  async updateProfile(
    partial: Partial<UserProfileData>
  ): Promise<UserProfileData> {
    const normalized = this.normalizePartial(partial);
    this.assertDisplayName(normalized.displayName);

    if (normalized.displayName !== undefined) {
      await this.auth.updateDisplayName(normalized.displayName);
    }

    return this.profiles.save(normalized);
  }

  save(
    partial: Partial<UserProfileData>,
    userOverride?: User | null
  ): UserProfileData {
    const normalized = this.normalizePartial(partial);
    this.assertDisplayName(normalized.displayName);
    return this.profiles.save(normalized, userOverride);
  }

  saveForUid(uid: string, partial: Partial<UserProfileData>): UserProfileData {
    if (!uid.trim()) {
      throw new Error('UID de usuario inválido');
    }
    const normalized = this.normalizePartial(partial);
    this.assertDisplayName(normalized.displayName);
    return this.profiles.saveForUid(uid, normalized);
  }

  private normalizePartial(
    partial: Partial<UserProfileData>
  ): Partial<UserProfileData> {
    const next: Partial<UserProfileData> = {};
    if (partial.displayName !== undefined) {
      next.displayName = partial.displayName.trim();
    }
    if (partial.phone !== undefined) {
      next.phone = partial.phone.trim();
    }
    if (partial.jobTitle !== undefined) {
      next.jobTitle = partial.jobTitle.trim();
    }
    return next;
  }

  private assertDisplayName(displayName: string | undefined): void {
    if (displayName === undefined) {
      return;
    }
    if (displayName.length < 2) {
      throw new Error('El nombre debe tener al menos 2 caracteres');
    }
  }
}

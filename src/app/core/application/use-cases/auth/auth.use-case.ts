import { Injectable, inject } from '@angular/core';
import { User } from 'firebase/auth';

import { AUTH_GATEWAY, AuthGateway } from '../../../domain/gateways/auth.gateway';
import {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
} from '../../../domain/models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthUseCase {
  private readonly auth = inject<AuthGateway>(AUTH_GATEWAY);

  readonly user = this.auth.user;
  readonly ready = this.auth.ready;

  get isAuthenticated(): boolean {
    return this.auth.isAuthenticated;
  }

  login(input: LoginInput): Promise<void> {
    return this.auth.login(input);
  }

  register(input: RegisterInput): Promise<User> {
    return this.auth.register(input);
  }

  logout(): Promise<void> {
    return this.auth.logout();
  }

  resetPassword(email: string): Promise<void> {
    return this.auth.resetPassword(email);
  }

  updateDisplayName(displayName: string): Promise<void> {
    return this.auth.updateDisplayName(displayName);
  }

  changePassword(input: ChangePasswordInput): Promise<void> {
    return this.auth.changePassword(input);
  }
}

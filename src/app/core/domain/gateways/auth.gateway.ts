import { InjectionToken, Signal } from '@angular/core';
import { User } from 'firebase/auth';

import {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
} from '../models/auth.model';

export abstract class AuthGateway {
  abstract readonly user: Signal<User | null>;
  abstract readonly ready: Signal<boolean>;
  abstract get isAuthenticated(): boolean;

  abstract login(input: LoginInput): Promise<void>;
  abstract register(input: RegisterInput): Promise<User>;
  abstract logout(): Promise<void>;
  abstract resetPassword(email: string): Promise<void>;
  abstract updateDisplayName(displayName: string): Promise<void>;
  abstract changePassword(input: ChangePasswordInput): Promise<void>;
}

export const AUTH_GATEWAY = new InjectionToken<AuthGateway>('AUTH_GATEWAY');

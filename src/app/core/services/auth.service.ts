import { Injectable, inject, signal } from '@angular/core';
import {
  EmailAuthProvider,
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';

import { RegisterInput } from '../models/user-profile.model';
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly firebase = inject(FirebaseService);
  private readonly userSignal = signal<User | null>(null);
  private readonly readySignal = signal(false);

  readonly user = this.userSignal.asReadonly();
  readonly ready = this.readySignal.asReadonly();

  constructor() {
    onAuthStateChanged(this.firebase.auth, (user) => {
      this.userSignal.set(user);
      this.readySignal.set(true);
    });
  }

  get isAuthenticated(): boolean {
    return this.userSignal() !== null;
  }

  async login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.firebase.auth, email.trim(), password);
  }

  async register(input: RegisterInput): Promise<User> {
    const credential = await createUserWithEmailAndPassword(
      this.firebase.auth,
      input.email.trim(),
      input.password
    );
    if (input.displayName.trim()) {
      await updateProfile(credential.user, {
        displayName: input.displayName.trim(),
      });
    }
    this.userSignal.set(this.firebase.auth.currentUser ?? credential.user);
    this.readySignal.set(true);
    return this.firebase.auth.currentUser ?? credential.user;
  }

  async logout(): Promise<void> {
    await signOut(this.firebase.auth);
  }

  async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(this.firebase.auth, email.trim());
  }

  async updateDisplayName(displayName: string): Promise<void> {
    const user = this.firebase.auth.currentUser;
    if (!user) {
      throw new Error('No hay sesión activa');
    }
    await updateProfile(user, { displayName: displayName.trim() });
    this.userSignal.set(this.firebase.auth.currentUser);
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const user = this.firebase.auth.currentUser;
    if (!user?.email) {
      throw new Error('No hay sesión activa');
    }

    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
  }
}

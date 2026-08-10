import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonNote,
  IonSpinner,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular/standalone';

import { AuthUseCase } from '../../../core/application/use-cases/auth/auth.use-case';
import { PreferencesUseCase } from '../../../core/application/use-cases/preferences/preferences.use-case';
import { ProfileUseCase } from '../../../core/application/use-cases/profile/profile.use-case';
import { RemoteConfigUseCase } from '../../../core/application/use-cases/remote-config/remote-config.use-case';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonContent,
    IonList,
    IonItem,
    IonInput,
    IonToggle,
    IonButton,
    IonSpinner,
    IonNote,
  ],
})
export class ProfilePage {
  private readonly auth = inject(AuthUseCase);
  private readonly profileUseCase = inject(ProfileUseCase);
  private readonly preferencesUseCase = inject(PreferencesUseCase);
  private readonly remoteConfig = inject(RemoteConfigUseCase);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly toastController = inject(ToastController);

  readonly saving = signal(false);
  readonly changingPassword = signal(false);
  readonly loggingOut = signal(false);

  readonly user = this.auth.user;
  readonly profile = this.profileUseCase.profile;
  readonly preferences = this.preferencesUseCase.preferences;
  readonly filterCategories = this.remoteConfig.filterCategories;
  readonly remoteConfigSource = this.remoteConfig.source;
  readonly remoteConfigError = this.remoteConfig.lastError;
  readonly refreshingRemoteConfig = signal(false);

  readonly sourceLabel = computed(() => {
    switch (this.remoteConfigSource()) {
      case 'remote':
        return 'Firebase Remote Config';
      case 'default':
        return 'default local (aún no remoto)';
      case 'static':
        return 'estático';
      default:
        return this.remoteConfigSource();
    }
  });

  readonly accountLabel = computed(() => {
    const data = this.profile();
    const current = this.user();
    return data.displayName.trim() || current?.email || 'Usuario';
  });

  readonly profileForm = this.fb.nonNullable.group({
    displayName: ['', [Validators.required, Validators.minLength(2)]],
    phone: [''],
    jobTitle: [''],
  });

  readonly passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', [Validators.required, Validators.minLength(6)]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    effect(() => {
      const data = this.profile();
      const user = this.user();
      if (!user || this.profileForm.dirty) {
        return;
      }

      this.profileForm.reset({
        displayName: data.displayName,
        phone: data.phone,
        jobTitle: data.jobTitle,
      });
    });
  }

  onToggle(
    key:
      | 'pushEnabled'
      | 'emailAlertsEnabled'
      | 'dueRemindersEnabled'
      | 'showCompletedTasks'
      | 'compactList',
    checked: boolean
  ): void {
    this.preferencesUseCase.update({ [key]: checked });
  }

  async onSaveProfile(): Promise<void> {
    if (this.profileForm.invalid || this.saving()) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    try {
      const value = this.profileForm.getRawValue();
      await this.profileUseCase.updateProfile({
        displayName: value.displayName,
        phone: value.phone,
        jobTitle: value.jobTitle,
      });
      this.profileForm.markAsPristine();
      await this.presentToast('Perfil actualizado');
    } catch {
      await this.presentToast('No se pudo actualizar el perfil', 'danger');
    } finally {
      this.saving.set(false);
    }
  }

  async onChangePassword(): Promise<void> {
    if (this.passwordForm.invalid || this.changingPassword()) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.changingPassword.set(true);
    try {
      const { currentPassword, newPassword } = this.passwordForm.getRawValue();
      await this.auth.changePassword({ currentPassword, newPassword });
      this.passwordForm.reset();
      await this.presentToast('Contraseña actualizada');
    } catch {
      await this.presentToast(
        'No se pudo cambiar la contraseña. Verifica la actual.',
        'danger'
      );
    } finally {
      this.changingPassword.set(false);
    }
  }

  async onResetPassword(): Promise<void> {
    const email = this.user()?.email;
    if (!email) {
      return;
    }

    try {
      await this.auth.resetPassword(email);
      await this.presentToast('Revisa tu correo para restablecer la contraseña');
    } catch {
      await this.presentToast('No se pudo enviar el correo', 'danger');
    }
  }

  async onRefreshRemoteConfig(): Promise<void> {
    if (this.refreshingRemoteConfig()) {
      return;
    }
    this.refreshingRemoteConfig.set(true);
    try {
      await this.remoteConfig.refresh();
      const error = this.remoteConfigError();
      if (error) {
        await this.presentToast(`Remote Config: ${error}`, 'danger');
        return;
      }
      await this.presentToast(
        this.filterCategories()
          ? `filter_categories=true (${this.sourceLabel()})`
          : `filter_categories=false (${this.sourceLabel()})`
      );
    } finally {
      this.refreshingRemoteConfig.set(false);
    }
  }

  async onLogout(): Promise<void> {
    this.loggingOut.set(true);
    try {
      await this.auth.logout();
      await this.router.navigateByUrl('/login', { replaceUrl: true });
    } finally {
      this.loggingOut.set(false);
    }
  }

  private async presentToast(
    message: string,
    color: 'success' | 'danger' = 'success'
  ): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2200,
      color,
    });
    await toast.present();
  }
}

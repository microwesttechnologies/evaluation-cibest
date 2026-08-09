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

import { AuthService } from '../../../../core/services/auth.service';
import { PreferencesService } from '../../../../core/services/preferences.service';
import { ProfileService } from '../../../../core/services/profile.service';
import { RemoteConfigService } from '../../../../core/services/remote-config.service';
import { pageEnter } from '../../../../shared/animations/ui.animations';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [pageEnter],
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
  private readonly auth = inject(AuthService);
  private readonly profileService = inject(ProfileService);
  private readonly preferencesService = inject(PreferencesService);
  private readonly remoteConfig = inject(RemoteConfigService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly toastController = inject(ToastController);

  readonly saving = signal(false);
  readonly changingPassword = signal(false);
  readonly loggingOut = signal(false);

  readonly user = this.auth.user;
  readonly profile = this.profileService.profile;
  readonly preferences = this.preferencesService.preferences;
  readonly filtersEnabled = this.remoteConfig.enableTaskFilters;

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
    this.preferencesService.update({ [key]: checked });
  }

  async onSaveProfile(): Promise<void> {
    if (this.profileForm.invalid || this.saving()) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    try {
      const value = this.profileForm.getRawValue();
      await this.auth.updateDisplayName(value.displayName);
      this.profileService.save({
        displayName: value.displayName.trim(),
        phone: value.phone.trim(),
        jobTitle: value.jobTitle.trim(),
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
      await this.auth.changePassword(currentPassword, newPassword);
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
    await this.remoteConfig.refresh();
    await this.presentToast(
      this.filtersEnabled()
        ? 'Feature flag: filtros activos'
        : 'Feature flag: filtros ocultos'
    );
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

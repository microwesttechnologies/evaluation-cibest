import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonList,
  IonSpinner,
  ToastController,
} from '@ionic/angular/standalone';

import { AuthUseCase } from '../../../../core/application/use-cases/auth/auth.use-case';
import { mapAuthError } from '../../../../shared/utils/auth-errors';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonList,
    IonItem,
    IonInput,
    IonButton,
    IonSpinner,
  ],
})
export class LoginPage {
  private readonly auth = inject(AuthUseCase);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly toastController = inject(ToastController);

  readonly loading = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');

    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login({ email, password });
      await this.router.navigateByUrl('/tabs/tasks', { replaceUrl: true });
    } catch (error) {
      this.error.set(mapAuthError(error, 'Correo o contraseña incorrectos.'));
    } finally {
      this.loading.set(false);
    }
  }

  async onResetPassword(): Promise<void> {
    const email = this.form.controls.email.value.trim();
    if (!email) {
      this.error.set('Escribe tu correo para recuperar la contraseña.');
      return;
    }

    try {
      await this.auth.resetPassword(email);
      const toast = await this.toastController.create({
        message: 'Te enviamos un correo para restablecer la contraseña.',
        duration: 2800,
        color: 'success',
      });
      await toast.present();
    } catch (error) {
      this.error.set(
        mapAuthError(error, 'No pudimos enviar el correo de recuperación.')
      );
    }
  }
}

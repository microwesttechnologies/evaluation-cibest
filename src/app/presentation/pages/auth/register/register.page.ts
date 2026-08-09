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
} from '@ionic/angular/standalone';

import { AuthUseCase } from '../../../../core/application/use-cases/auth/auth.use-case';
import { ProfileUseCase } from '../../../../core/application/use-cases/profile/profile.use-case';
import { mapAuthError } from '../../../../shared/utils/auth-errors';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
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
export class RegisterPage {
  private readonly auth = inject(AuthUseCase);
  private readonly profiles = inject(ProfileUseCase);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    displayName: ['', [Validators.required, Validators.minLength(2)]],
    phone: [''],
    jobTitle: [''],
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
      const value = this.form.getRawValue();
      const user = await this.auth.register({
        email: value.email,
        password: value.password,
        displayName: value.displayName,
        phone: value.phone,
        jobTitle: value.jobTitle,
      });

      this.profiles.saveForUid(user.uid, {
        displayName: value.displayName.trim(),
        phone: value.phone.trim(),
        jobTitle: value.jobTitle.trim(),
      });

      await this.router.navigateByUrl('/tabs/tasks', { replaceUrl: true });
    } catch (error) {
      this.error.set(
        mapAuthError(
          error,
          'No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo.'
        )
      );
    } finally {
      this.loading.set(false);
    }
  }
}

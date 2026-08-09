import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router } from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';

import { AuthUseCase } from '../../core/application/use-cases/auth/auth.use-case';

async function waitUntilAuthReady(auth: AuthUseCase): Promise<void> {
  if (auth.ready()) {
    return;
  }

  await firstValueFrom(toObservable(auth.ready).pipe(filter(Boolean)));
}

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthUseCase);
  const router = inject(Router);

  await waitUntilAuthReady(auth);

  if (auth.isAuthenticated) {
    return true;
  }

  return router.createUrlTree(['/login']);
};

export const publicGuard: CanActivateFn = async () => {
  const auth = inject(AuthUseCase);
  const router = inject(Router);

  await waitUntilAuthReady(auth);

  if (auth.isAuthenticated) {
    return router.createUrlTree(['/tabs/tasks']);
  }

  return true;
};

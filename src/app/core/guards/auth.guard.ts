import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.ready()) {
    await new Promise<void>((resolve) => {
      const timer = setInterval(() => {
        if (auth.ready()) {
          clearInterval(timer);
          resolve();
        }
      }, 40);
    });
  }

  if (auth.isAuthenticated) {
    return true;
  }

  return router.createUrlTree(['/login']);
};

export const publicGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.ready()) {
    await new Promise<void>((resolve) => {
      const timer = setInterval(() => {
        if (auth.ready()) {
          clearInterval(timer);
          resolve();
        }
      }, 40);
    });
  }

  if (auth.isAuthenticated) {
    return router.createUrlTree(['/tabs/tasks']);
  }

  return true;
};

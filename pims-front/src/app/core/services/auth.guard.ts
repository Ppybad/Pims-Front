import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, AUTH_KEY, LOCK_KEY } from './auth';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const isAuth = localStorage.getItem(AUTH_KEY) === '1';
  const isLocked = localStorage.getItem(LOCK_KEY) === '1';
  if (!isAuth) {
    router.navigate(['/login']);
    return false;
  }

  return true;
};

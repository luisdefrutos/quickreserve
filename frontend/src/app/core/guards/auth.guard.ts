import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.isLoggedIn()) return true;
  inject(Router).navigate(['/login']);
  return false;
};

export const clientGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.isClient()) return true;
  inject(Router).navigate(['/restaurants']);
  return false;
};

export const restaurantGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.isRestaurant()) return true;
  inject(Router).navigate(['/restaurants']);
  return false;
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (!auth.isLoggedIn()) return true;
  // Redirigir según rol si ya está logueado
  if (auth.isRestaurant()) inject(Router).navigate(['/dashboard']);
  else inject(Router).navigate(['/restaurants']);
  return false;
};

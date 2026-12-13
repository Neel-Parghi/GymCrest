import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { isPlatformServer } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { AuthApiService } from '../services/auth-api.service';

export const loggedInGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthApiService);
  const platformId = inject(PLATFORM_ID);

  if (isPlatformServer(platformId)) {
    return true;
  }

  if (authService.isAuthenticated()) {
    authService.redirectUserByRole();
    return false;
  }

  // The landing page is the website's front door; the Android app opens on the login screen instead
  if (Capacitor.isNativePlatform() && state.url.split(/[?#]/)[0] === '/') {
    return router.createUrlTree(['/login']);
  }

  return true;
};

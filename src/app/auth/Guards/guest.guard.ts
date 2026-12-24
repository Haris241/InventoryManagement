import { CanActivateFn, Router } from '@angular/router';
import { BaseApiService } from '../../services/base-api.service';
import { inject } from '@angular/core';

export const guestGuard: CanActivateFn = () => {
  const auth = inject(BaseApiService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    return true;
  } else {
    return router.createUrlTree([auth.hasRole('ERPAdmin') ? '/Admin/clients' : '/modules']);
  }
};

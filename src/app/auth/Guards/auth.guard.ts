import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { BaseApiService } from '../../services/base-api.service';

export const authGuard: CanActivateChildFn = (childRoute, state) => {
  const auth = inject(BaseApiService);
  const router = inject(Router);
  if (auth.isLoggedIn()) {
    return true;
  } else {
    return router.createUrlTree(['/login']);
  }
};

export const tenantRoleGuard: CanActivateChildFn = () => {
  const auth = inject(BaseApiService);
  const router = inject(Router);
  if (auth.hasRole('ERPAdmin')) return router.createUrlTree(['/Admin/clients']);
  if (auth.hasRole('Admin')) return true;
  return router.createUrlTree(['/login']);
};

export const platformAdminGuard: CanActivateChildFn = () => {
  const auth = inject(BaseApiService);
  const router = inject(Router);
  if (auth.isLoggedIn() && auth.hasRole('ERPAdmin')) return true;
  return router.createUrlTree(auth.isLoggedIn() ? ['/modules'] : ['/login']);
};

export const authOnlyGuard: CanActivateFn = () => {
  const auth = inject(BaseApiService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) return router.createUrlTree(['/login']);
  return auth.hasRole('ERPAdmin') ? router.createUrlTree(['/Admin/clients']) : true;
};

import { Routes } from '@angular/router';
import { LoginComponent } from '../auth/login/login.component';
import { AuthComponent } from '../auth/auth/auth.component';
import { guestGuard } from '../auth/Guards/guest.guard';
import { authOnlyGuard } from '../auth/Guards/auth.guard';

export const authRoutes: Routes = [
  // Home page — the public landing page (entry point)
  {
    path: '',
    loadComponent: () => import('../home/home.component').then((m) => m.HomeComponent),
  },
  // Login page — nested inside AuthComponent layout
  {
    path: '',
    component: AuthComponent,
    children: [
      {
        path: 'login',
        component: LoginComponent,
        canActivate: [guestGuard],
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('../auth/password/forgot-password.component').then(
            (m) => m.ForgotPasswordComponent,
          ),
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('../auth/password/reset-password.component').then((m) => m.ResetPasswordComponent),
      },
    ],
  },
  {
    path: 'register',
    loadComponent: () =>
      import('../auth/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'modules',
    canActivate: [authOnlyGuard],
    loadComponent: () =>
      import('../auth/modules-layout/modules-layout.component').then(
        (m) => m.ModulesLayoutComponent,
      ),
  },
  {
    path: 'change-password',
    canActivate: [authOnlyGuard],
    loadComponent: () =>
      import('../auth/password/change-password.component').then((m) => m.ChangePasswordComponent),
  },
  // Public pages — implement content when ready
  {
    path: 'about',
    loadComponent: () => import('../about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'contact',
    loadComponent: () => import('../contact/contact.component').then((m) => m.ContactComponent),
  },
];

import { Routes } from '@angular/router';
import { platformAdminGuard } from '../auth/Guards/auth.guard';

export const adminRoutes: Routes = [
  {
    path: 'Admin',
    canActivateChild: [platformAdminGuard],
    loadComponent: () =>
      import('../features/AdminModule/admin-layout/admin-layout.component').then(
        (m) => m.AdminLayoutComponent,
      ),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('../features/AdminModule/Dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'clients',
        loadComponent: () =>
          import('../features/AdminModule/Clients/client-list.component').then(
            (m) => m.ClientListComponent,
          ),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
];

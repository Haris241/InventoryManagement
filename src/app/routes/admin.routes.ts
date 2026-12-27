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
      {
        path: 'modules',
        loadComponent: () =>
          import('../features/AdminModule/Modules/ModuleList/module-list.component').then(
            (m) => m.ModuleListComponent,
          ),
      },
      {
        path: 'modules/add',
        loadComponent: () =>
          import(
            '../features/AdminModule/Modules/ModuleAddUpdate/module-add-update.component'
          ).then((m) => m.ModuleAddUpdateComponent),
      },
      {
        path: 'modules/edit/:id',
        loadComponent: () =>
          import(
            '../features/AdminModule/Modules/ModuleAddUpdate/module-add-update.component'
          ).then((m) => m.ModuleAddUpdateComponent),
      },
      {
        path: 'module-prices',
        loadComponent: () =>
          import(
            '../features/AdminModule/ModulePrices/ModulePriceList/module-price-list.component'
          ).then((m) => m.ModulePriceListComponent),
      },
      {
        path: 'module-prices/add',
        loadComponent: () =>
          import(
            '../features/AdminModule/ModulePrices/ModulePriceAddUpdate/module-price-add-update.component'
          ).then((m) => m.ModulePriceAddUpdateComponent),
      },
      {
        path: 'module-prices/edit/:id',
        loadComponent: () =>
          import(
            '../features/AdminModule/ModulePrices/ModulePriceAddUpdate/module-price-add-update.component'
          ).then((m) => m.ModulePriceAddUpdateComponent),
      },
      {
        path: 'contacts',
        loadComponent: () =>
          import('../features/AdminModule/Contacts/contact-inbox.component').then(
            (m) => m.ContactInboxComponent,
          ),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
];

import { Routes } from '@angular/router';
import { SALES_LAYOUT_CONFIG } from '../shared/GlobalLayout/ConfigFiles/sale-layout.config';
import { salesReportsRoutes } from './sales-reports.routes';
import { authGuard, tenantRoleGuard } from '../auth/Guards/auth.guard';
export const salesRoutes: Routes = [
  {
    path: 'Sales',
    canActivateChild: [authGuard, tenantRoleGuard],
    data: { layoutConfig: SALES_LAYOUT_CONFIG },
    loadComponent: () =>
      import('../shared/GlobalLayout/Component/globallayout.component').then(
        (m) => m.GloballayoutComponent,
      ),
    children: [
      {
        path: 'salesdashboard',
        loadComponent: () =>
          import('../features/SaleModule/SaleDashboard/sale-dashboard.component').then(
            (m) => m.SaleDashboardComponent,
          ),
      },
      ...salesReportsRoutes,
      {
        path: 'customerAdd',
        loadComponent: () =>
          import(
            '../features/SaleModule/Customer/CustomerAddUpdate/customer-add-update.component'
          ).then((m) => m.CustomerAddUpdateComponent),
      },
      {
        path: 'customerEdit/:id',
        loadComponent: () =>
          import(
            '../features/SaleModule/Customer/CustomerAddUpdate/customer-add-update.component'
          ).then((m) => m.CustomerAddUpdateComponent),
      },
      {
        path: 'CustomerList',
        loadComponent: () =>
          import('../features/SaleModule/Customer/CustomerList/customer-list.component').then(
            (m) => m.CustomerListComponent,
          ),
      },
      {
        path: 'saleorderadd',
        loadComponent: () =>
          import(
            '../features/SaleModule/SaleOrder/SaleOrderAddUpdate/sale-order-add-update.component'
          ).then((m) => m.SaleOrderAddUpdateComponent),
      },
      {
        path: 'saleorderedit/:id',
        loadComponent: () =>
          import(
            '../features/SaleModule/SaleOrder/SaleOrderAddUpdate/sale-order-add-update.component'
          ).then((m) => m.SaleOrderAddUpdateComponent),
      },
      {
        path: 'saleorderlist',
        loadComponent: () =>
          import('../features/SaleModule/SaleOrder/SaleOrderList/sale-order-list.component').then(
            (m) => m.SaleOrderListComponent,
          ),
      },
      {
        path: 'saleinvoiceadd',
        loadComponent: () =>
          import(
            '../features/SaleModule/SaleInvoice/SaleInvoiceAddUpdate/sale-invoice-add-update.component'
          ).then((m) => m.SaleInvoiceAddUpdateComponent),
      },
      {
        path: 'saleinvoiceedit/:id',
        loadComponent: () =>
          import(
            '../features/SaleModule/SaleInvoice/SaleInvoiceAddUpdate/sale-invoice-add-update.component'
          ).then((m) => m.SaleInvoiceAddUpdateComponent),
      },
      {
        path: 'saleinvoicelist',
        loadComponent: () =>
          import(
            '../features/SaleModule/SaleInvoice/SaleInvoiceList/sale-invoice-list.component'
          ).then((m) => m.SaleInvoiceListComponent),
      },
      {
        path: 'posinvoiceadd',
        loadComponent: () =>
          import('../features/SaleModule/POSInvoice/POSAddUpdate/posadd-update.component').then(
            (m) => m.POSAddUpdateComponent,
          ),
      },
      {
        path: 'posinvoiceedit/:id',
        loadComponent: () =>
          import('../features/SaleModule/POSInvoice/POSAddUpdate/posadd-update.component').then(
            (m) => m.POSAddUpdateComponent,
          ),
      },
      {
        path: 'posinvoicelist',
        loadComponent: () =>
          import('../features/SaleModule/POSInvoice/POSList/poslist.component').then(
            (m) => m.POSListComponent,
          ),
      },
      {
        path: 'salesmenadd',
        loadComponent: () =>
          import(
            '../features/SaleModule/SalesMen/SalesMenAddUpdate/sales-men-add-update.component'
          ).then((m) => m.SalesMenAddUpdateComponent),
      },
      {
        path: 'salesmenedit/:id',
        loadComponent: () =>
          import(
            '../features/SaleModule/SalesMen/SalesMenAddUpdate/sales-men-add-update.component'
          ).then((m) => m.SalesMenAddUpdateComponent),
      },
      {
        path: 'salesmenlist',
        loadComponent: () =>
          import('../features/SaleModule/SalesMen/SalesMenList/sales-men-list.component').then(
            (m) => m.SalesMenListComponent,
          ),
      },

      {
        path: '',
        redirectTo: 'salesdashboard',
        pathMatch: 'full',
      },
    ],
  },
];

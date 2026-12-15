import { Routes } from '@angular/router';

export const salesReportsRoutes: Routes = [
    {
        path: 'salesReports',
        data: { module: 'Sales' },
        loadComponent: () => import('../shared/report-layout/report-layout.component').then(m => m.ReportLayoutComponent)
    },
    {
        path: 'salesReports/salesAnalysis',
        loadComponent: () => import('../features/SaleModule/SaleReport/sales-analysis/sales-analysis.component').then(m => m.SalesAnalysisComponent)
    },
    {
        path: 'salesReports/salesRegister',
        loadComponent: () => import('../features/SaleModule/SaleReport/sales-register/sales-register.component').then(m => m.SalesRegisterComponent)
    },
    {
        path: 'salesReports/posSalesSummary',
        loadComponent: () => import('../features/SaleModule/SaleReport/pos-sales-summary/pos-sales-summary.component').then(m => m.PosSalesSummaryComponent)
    },
    {
        path: 'salesReports/grossProfitAnalysis',
        loadComponent: () => import('../features/SaleModule/SaleReport/gross-profit-analysis/gross-profit-analysis.component').then(m => m.GrossProfitAnalysisComponent)
    },
    {
        path: 'salesReports/saleOrderOutstanding',
        loadComponent: () => import('../features/SaleModule/SaleReport/sale-order-outstanding/sale-order-outstanding.component').then(m => m.SaleOrderOutstandingComponent)
    },
    {
        path: 'salesReports/salesReturnAnalysis',
        loadComponent: () => import('../features/SaleModule/SaleReport/sales-return-analysis/sales-return-analysis.component').then(m => m.SalesReturnAnalysisComponent)
    },
    {
        path: 'salesReports/pendingSalesTransactions',
        loadComponent: () => import('../features/SaleModule/SaleReport/pending-sales-transactions/pending-sales-transactions.component').then(m => m.PendingSalesTransactionsComponent)
    },
    {
        path: 'salesReports/customerSalesSummary',
        loadComponent: () => import('../features/SaleModule/SaleReport/customer-sales-summary/customer-sales-summary.component').then(m => m.CustomerSalesSummaryComponent)
    },
    {
        path: 'salesReports/inactiveCustomers',
        loadComponent: () => import('../features/SaleModule/SaleReport/inactive-customers/inactive-customers.component').then(m => m.InactiveCustomersComponent)
    }
];

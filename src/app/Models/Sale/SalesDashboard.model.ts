import { DashboardSearch } from "../Common/Dashboard.model";

export interface SalesDashboardSearch extends DashboardSearch {}

export interface SalesDashboardData {
    grossSales: number;
    returnAmount: number;
    netSales: number;
    invoiceCount: number;
    averageInvoiceValue: number;
    paidOnIncludedInvoices: number;
    currentBalanceDueOnIncludedInvoices: number;
    openOrderCount: number;
    estimatedOpenOrderValue: number;
    salesTrend: SalesDashboardTrendPoint[];
    topProductsByLineAmount: SalesDashboardProduct[];
}

export interface SalesDashboardTrendPoint {
    period: string;
    sales: number;
    returns: number;
}

export interface SalesDashboardProduct {
    productId: string;
    productName: string;
    quantity: number;
    salesAmount: number;
}

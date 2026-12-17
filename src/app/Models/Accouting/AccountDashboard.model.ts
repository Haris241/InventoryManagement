import { BalanceData } from "./AccountReports.model";
import { DashboardSearch } from "../Common/Dashboard.model";

export { DashboardDateFilter as AccountDashboardFilterType } from "../Common/Dashboard.model";

export interface AccountDashBoardData {
    totalCash: BalanceData;
    totalBank: BalanceData;
    totalRevenue: BalanceData;
    totalExpenses: BalanceData;
    netProfit: BalanceData;
    topAccountsPayable: AccountBalanceData[];
    topAccountsReceivable: AccountBalanceData[];
    revenueExpenseTrend: RevenueExpenseTrendPoint[];
    expenseBreakdown: CategoryBreakdownItem[];
}
export interface AccountBalanceData {
    name: string;
    balance: BalanceData;
}
export interface RevenueExpenseTrendPoint {
    period: string;
    revenue: number;
    expense: number;
}
export interface CategoryBreakdownItem {
    accountId: number;
    categoryName: string;
    amount: number;
}

export interface AccountsDashBoardSearch extends DashboardSearch {}

export enum DashboardDateFilter {
    Today = 1,
    ThisWeek = 2,
    ThisMonth = 3,
    SixMonth = 4,
    YearToDate = 5,
    FullFiscalYear = 6
}

export interface DashboardSearch {
    filterType?: DashboardDateFilter | null;
    refresh?: boolean;
}



// ============================================================================
// Sales Enums (verify exact integer values against C# enum definitions)

import { CursorPaginationResult } from "../../Models/Pagination.model";

// ============================================================================
export enum SalesOrderStatus {
    Draft = 0,
    Approved = 1,
    Cancelled = 2
}

export enum SalesOrderFulfillmentStatus {
    Open = 0,
    PartiallyFulfilled = 1,
    FullyFulfilled = 2,
    Cancelled = 3
}

export enum SalesOrderInvoicingStatus {
    NotInvoiced = 0,
    PartiallyInvoiced = 1,
    FullyInvoiced = 2,
    Cancelled = 3
}

export enum CustomerType {
    WalkIn = 0,
    Regular = 1,
    Wholesale = 2
}

export enum PaymentMode {
    Cash = 0,
    Card = 1,
    BankTransfer = 2,
    Credit = 3
}

export enum SalesReturnReason {
    Damaged = 0,
    WrongItem = 1,
    QualityIssue = 2,
    Excess = 3,
    Other = 4
}

export enum SalesReturnSourceModule {
    SalesOrder = 0,
    SalesInvoice = 1
}

export enum PendingSalesTransactionType {
    All = 0,
    SalesOrder = 1,
    OutwardGatePass = 2,
    SalesInvoice = 3,
    SalesReturn = 4
}

export enum PendingSalesStage {
    All = 0,
    Draft = 1,
    PendingDelivery = 2,
    PendingInvoicing = 3,
    PendingGateExit = 4,
    PendingReturnReceipt = 5
}

// ============================================================================
// 1. Sales Analysis
// ============================================================================
export interface SalesAnalysisSearch {
    fromDate: string | null;
    fromDateUI: Date | null;
    toDate: string | null;
    toDateUI: Date | null;
    customerId: string | null;
    warehouseId: number | null;
    productId: string | null;
    productVariantId: string | null;
    productCategoryId: number | null;
    nextCursor: string | null;
    previousCursor: string | null;
}

export interface SalesAnalysisData {
    fromDate: Date;
    toDate: Date;
    totalOrders: number;
    totalItems: number;
    totalQuantity: number;
    totalDeliveredQuantity: number;
    totalDiscountAmount: number;
    totalTaxAmount: number;
    totalGrandTotal: number;
    totalSubTotal: number;
    averageOrderValue: number;
    filterCustomer: string;
    filterWarehouse: string;
    filterCategory: string;
    items: CursorPaginationResult<SalesAnalysisItemData>;
}

export interface SalesAnalysisItemData {
    id: string;
    createdAt: Date;
    salesOrderId: string;
    orderNumber: string;
    orderDate: Date;
    customerId: string;
    customerName: string;
    productId: string;
    productNumber: string;
    productName: string;
    productVariantId: string;
    variantName: string;
    sku: string;
    categoryName: string;
    uom: string;
    warehouseId: number;
    warehouseName: string;
    quantity: number;
    deliveredQuantity: number;
    rate: number;
    discountPercentage: number;
    discountAmount: number;
    taxAmount: number;
    lineTotal: number;
    fulfillmentStatus: string;
}

// ============================================================================
// 2. Sales Register
// ============================================================================
export interface SalesRegisterSearch {
    fromDate: string | null;
    fromDateUI: Date | null;
    toDate: string | null;
    toDateUI: Date | null;
    customerId: string | null;
    status: SalesOrderStatus | null;
    fulfillmentStatus: SalesOrderFulfillmentStatus | null;
    invoicingStatus: SalesOrderInvoicingStatus | null;
    nextCursor: string | null;
    previousCursor: string | null;
}

export interface SalesRegisterData {
    fromDate: Date;
    toDate: Date;
    totalOrders: number;
    approvedOrders: number;
    draftOrders: number;
    cancelledOrders: number;
    totalSubTotal: number;
    totalDiscountAmount: number;
    totalTaxAmount: number;
    totalGrandTotal: number;
    filterCustomer: string;
    filterStatus: string;
    orders: CursorPaginationResult<SalesRegisterItemData>;
}

export interface SalesRegisterItemData {
    id: string;
    createdAt: Date;
    orderNumber: string;
    orderDate: Date;
    expectedDeliveryDate: Date | null;
    customerId: string;
    customerCode: string;
    customerName: string;
    lineCount: number;
    subTotal: number;
    discountAmount: number;
    taxAmount: number;
    grandTotal: number;
    status: string;
    fulfillmentStatus: string;
    invoicingStatus: string;
    createdBy: string;
}

// ============================================================================
// 3. POS Sales Summary
// ============================================================================
export interface POSSalesSummarySearch {
    fromDate: string | null;
    fromDateUI: Date | null;
    toDate: string | null;
    toDateUI: Date | null;
    customerType: CustomerType | null;
    paymentMode: PaymentMode | null;
    warehouseId: number | null;
    nextCursor: string | null;
    previousCursor: string | null;
}

export interface POSSalesSummaryData {
    fromDate: Date;
    toDate: Date;
    filterCustomerType: string;
    filterWarehouse: string;
    totalTransactions: number;
    totalQuantity: number;
    totalSubTotal: number;
    totalDiscountAmount: number;
    totalTaxAmount: number;
    totalGrandTotal: number;
    averageTicketValue: number;
    dailySummaries: CursorPaginationResult<POSSalesSummaryItemData>;
}

export interface POSSalesSummaryItemData {
    id: string;
    createdAt: Date;
    saleDate: Date;
    transactionCount: number;
    totalQuantity: number;
    subTotal: number;
    discountAmount: number;
    taxAmount: number;
    grandTotal: number;
    averageTicketValue: number;
}

// ============================================================================
// 4. Gross Profit Analysis
// ============================================================================
export interface GrossProfitAnalysisSearch {
    fromDate: string | null;
    fromDateUI: Date | null;
    toDate: string | null;
    toDateUI: Date | null;
    customerId: string | null;
    warehouseId: number | null;
    productId: string | null;
    productVariantId: string | null;
    productCategoryId: number | null;
    nextCursor: string | null;
    previousCursor: string | null;
}

export interface GrossProfitAnalysisData {
    fromDate: Date;
    toDate: Date;
    totalItems: number;
    totalQuantitySold: number;
    totalNetRevenue: number;
    totalCostOfGoodsSold: number;
    totalGrossProfit: number;
    overallMarginPercentage: number;
    filterCustomer: string;
    filterWarehouse: string;
    filterCategory: string;
    items: CursorPaginationResult<GrossProfitAnalysisItemData>;
}

export interface GrossProfitAnalysisItemData {
    id: string;
    createdAt: Date;
    productId: string;
    productVariantId: string;
    warehouseId: number;
    sku: string;
    productName: string;
    variantName: string;
    categoryName: string;
    uom: string;
    warehouseName: string;
    quantitySold: number;
    averageSellingPrice: number;
    netRevenue: number;
    unitCost: number;
    costOfGoodsSold: number;
    grossProfit: number;
    marginPercentage: number;
}

// ============================================================================
// 5. Sale Order Outstanding
// ============================================================================
export interface SaleOrderOutstandingSearch {
    fromDate: string | null;
    fromDateUI: Date | null;
    toDate: string | null;
    toDateUI: Date | null;
    overdueOnly: boolean;
    customerId: string | null;
    warehouseId: number | null;
    productId: string | null;
    productVariantId: string | null;
    nextCursor: string | null;
    previousCursor: string | null;
}

export interface SaleOrderOutstandingData {
    fromDate: Date;
    toDate: Date;
    totalOrders: number;
    totalLines: number;
    totalOrderedQuantity: number;
    totalDeliveredQuantity: number;
    totalPendingQuantity: number;
    totalPendingValue: number;
    overdueOrdersCount: number;
    overdueValue: number;
    filterCustomer: string;
    filterWarehouse: string;
    items: CursorPaginationResult<SaleOrderOutstandingItemData>;
}

export interface SaleOrderOutstandingItemData {
    id: string;
    createdAt: Date;
    salesOrderId: string;
    orderNumber: string;
    orderDate: Date;
    expectedDeliveryDate: Date | null;
    isOverdue: boolean;
    daysOverdue: number;
    customerId: string;
    customerName: string;
    sku: string;
    productName: string;
    variantName: string;
    uom: string;
    warehouseName: string;
    orderedQuantity: number;
    deliveredQuantity: number;
    pendingQuantity: number;
    unitRate: number;
    discountPercentage: number;
    pendingValue: number;
    fulfillmentStatus: string;
}

// ============================================================================
// 6. Sales Return Analysis
// ============================================================================
export interface SalesReturnAnalysisSearch {
    fromDate: string | null;
    fromDateUI: Date | null;
    toDate: string | null;
    toDateUI: Date | null;
    customerId: string | null;
    warehouseId: number | null;
    productId: string | null;
    productVariantId: string | null;
    reason: SalesReturnReason | null;
    sourceModule: SalesReturnSourceModule | null;
    nextCursor: string | null;
    previousCursor: string | null;
}

export interface SalesReturnAnalysisData {
    fromDate: Date;
    toDate: Date;
    totalReturns: number;
    totalReturnLines: number;
    totalReturnedQuantity: number;
    totalReceivedQuantity: number;
    totalTaxAmount: number;
    totalReturnValue: number;
    totalCostAmount: number;
    filterCustomer: string;
    filterWarehouse: string;
    filterReason: string;
    filterSourceModule: string;
    items: CursorPaginationResult<SalesReturnAnalysisItemData>;
}

export interface SalesReturnAnalysisItemData {
    id: string;
    createdAt: Date;
    salesReturnId: string;
    returnNumber: string;
    returnDate: Date;
    sourceModule: string;
    reason: string;
    customerName: string;
    warehouseName: string;
    sku: string;
    productName: string;
    variantName: string;
    uom: string;
    returnedQuantity: number;
    receivedQuantity: number;
    unitRate: number;
    discountPercentage: number;
    taxAmount: number;
    returnValue: number;
    costAmount: number;
}

// ============================================================================
// 7. Pending Sales Transactions
// ============================================================================
export interface PendingSalesTransactionsSearch {
    fromDate: string | null;
    fromDateUI: Date | null;
    toDate: string | null;
    toDateUI: Date | null;
    transactionType: PendingSalesTransactionType | null;
    stage: PendingSalesStage | null;
    customerId: string | null;
    warehouseId: number | null;
    nextCursor: string | null;
    previousCursor: string | null;
}

export interface PendingSalesTransactionsData {
    fromDate: Date;
    toDate: Date;
    filterTransactionType: string;
    filterStage: string;
    filterCustomer: string;
    filterWarehouse: string;
    totalPendingTransactions: number;
    totalPendingValue: number;
    draftCount: number;
    pendingDeliveryCount: number;
    pendingInvoicingCount: number;
    pendingGateExitCount: number;
    pendingReturnReceiptCount: number;
    transactions: CursorPaginationResult<PendingSalesTransactionItemData>;
}

export interface PendingSalesTransactionItemData {
    id: string;
    createdAt: Date;
    transactionDate: Date;
    transactionType: string;
    documentNo: string;
    customerName: string;
    warehouseName: string;
    stage: string;
    itemCount: number;
    pendingQuantity: number;
    pendingValue: number;
    daysPending: number;
    createdBy: string;
    remarks: string | null;
}

// ============================================================================
// 8. Customer Sales Summary
// ============================================================================
export interface CustomerSalesSummarySearch {
    fromDate: string | null;
    fromDateUI: Date | null;
    toDate: string | null;
    toDateUI: Date | null;
    customerId: string | null;
    customerType: CustomerType | null;
    nextCursor: string | null;
    previousCursor: string | null;
}

export interface CustomerSalesSummaryData {
    fromDate: Date;
    toDate: Date;
    filterCustomerType: string;
    totalCustomers: number;
    activeCustomers: number;
    totalOrders: number;
    totalSubTotal: number;
    totalDiscountAmount: number;
    totalTaxAmount: number;
    totalGrossSales: number;
    totalReturnAmount: number;
    totalNetSales: number;
    customers: CursorPaginationResult<CustomerSalesSummaryItemData>;
}

export interface CustomerSalesSummaryItemData {
    id: string;
    createdAt: Date;
    customerId: string;
    customerCode: string;
    customerName: string;
    customerType: string;
    orderCount: number;
    totalQuantity: number;
    subTotal: number;
    discountAmount: number;
    taxAmount: number;
    grossSales: number;
    returnAmount: number;
    netSales: number;
    averageOrderValue: number;
    lastOrderDate: Date | null;
}

// ============================================================================
// 9. Inactive Customers
// ============================================================================
export interface InactiveCustomersSearch {
    fromDate: string | null;
    fromDateUI: Date | null;
    toDate: string | null;
    toDateUI: Date | null;
    daysThreshold: number;
    customerType: CustomerType | null;
    includeNeverOrdered: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
}

export interface InactiveCustomersData {
    asOfDate: Date;
    cutoffDate: Date;
    daysThreshold: number;
    filterCustomerType: string;
    totalInactiveCustomers: number;
    neverOrderedCount: number;
    lapsedCustomersCount: number;
    totalHistoricalSales: number;
    customers: CursorPaginationResult<InactiveCustomerItemData>;
}

export interface InactiveCustomerItemData {
    id: string;
    createdAt: Date;
    customerId: string;
    customerCode: string;
    customerName: string;
    customerType: string;
    email: string | null;
    phone: string | null;
    city: string | null;
    lastOrderDate: Date | null;
    daysSinceLastOrder: number | null;
    lifetimeOrders: number;
    lifetimeSales: number;
    inactivityStatus: string;
}
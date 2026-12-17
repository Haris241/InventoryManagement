import { DashboardSearch } from "../Common/Dashboard.model";

export interface InventoryDashboardSearch extends DashboardSearch {}

export interface InventoryDashboardData {
    onHandQuantity: number;
    stockValue: number;
    snapshotTrackedVariants: number;
    zeroStockVariants: number;
    negativeStockVariants: number;
    periodInQuantity: number;
    periodOutQuantity: number;
    movementTrend: InventoryMovementTrendPoint[];
    highestValueVariants: InventoryDashboardVariant[];
}

export interface InventoryMovementTrendPoint {
    period: string;
    inQuantity: number;
    outQuantity: number;
}

export interface InventoryDashboardVariant {
    productId: string;
    productVariantId: string;
    productName: string;
    variantName: string;
    sku: string;
    quantity: number;
    stockValue: number;
}

import { GetUserNotifications } from "./Notification.model";

export interface ClientSettingGetDTO {
    id: string;
    name: string;
    imagePath: string;
}

export interface ClientSettingUpdateDTO {
    id: string;
    name: string;
    imageFile?: File;
    imagePath?: string;
}
export interface InventoryWorkflowDto {
    id: string;
    enableDemand: boolean;
    enableGateEntry: boolean;
    enableGRN: boolean;
    enableOutwardGatePass: boolean;
    enableInternalMovement: boolean;
    requirePOForGRN: boolean;
    enableBarcode: boolean;
    enableWareHouseLocations: boolean;
    postingPoint: VoucherPostingPoint;

}
export enum PakistanProvince {
    Punjab = 1,
    Sindh = 2,
    KhyberPakhtunkhwa = 3,
    Balochistan = 4,
    Islamabad = 5,
    Ajk = 6,
    GilgitBaltistan = 7
}

export interface SalesWorkflowDto {
    id: string;
    enableNegativeStock: boolean;
    enableEInvoice: boolean;
    fbrBearerToken: string;
    ntnOrCnic: string;
    businessName: string;
    province: PakistanProvince | null;
    address: string;
}
export enum VoucherPostingPoint {
    PurchaseOrder,
    GRN,
    PurchaseInvoice
}
export interface AccountMappingDto {
    id?: string;
    key: AccountMappingKey;
    keyName?: string;
    chartOfAccountId: number;
    chartOfAccountName?: string;
}
export interface AccountMappingBulkSaveDTO {
    mappings: AccountMappingDto[];
}
export enum AccountMappingKey {
    // Asset
    InventoryDefault = 1,
    // Liability
    GRNI = 2,
    // Revenue
    Sales = 3,
    // Expense
    COGS = 4,
    //Equity
    OpeningStockOffset = 5,
    // Asset
    InputTaxAccount = 6,
    // Liability
    OutputTaxAccount = 7,
    // Expense
    GeneralOutwardExpense = 8,
    // Expense
    InventoryAdjustment = 9,
    // Asset with usage only Cash
    Cash = 10,
    // Asset with usage only Bank
    Bank = 11


}
export interface InventoryRouteSettingsDto {
    enableDemand: boolean;
    enableGateEntry: boolean;
    enableGRN: boolean;
    enableOutwardGatePass: boolean;
    enableInternalMovement: boolean;
}
export interface LayoutFormRequestDto {
    inventoryRoutes?: boolean;
}
export interface LayoutFormDto {
    notifications: GetUserNotifications[];
    inventoryRoutes?: InventoryRouteSettingsDto;
}
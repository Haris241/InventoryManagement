export interface ProductVariantSearchDto {
    id: string;
    displayName: string;
    sku: string;
    barcode: string;
    uom: string;
    cost: number;
    taxRate?: number | null;
    hsCode?: string | null;
}
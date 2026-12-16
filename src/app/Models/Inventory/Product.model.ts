import { AutoDropdown } from "../Pagination.model";

export interface ProductDTO {
    id?: string;
    productName: string;
    productNumber: string;
    productDescription: string;
    uom: UOM | null;
    productType: ProductType | null;
    taxRate: number;
    isActive: boolean;
    productCategoryId: number | null;
    productCategoryName?: string;
    brandId: number | null;
    brandName?: string;
    hsCode: string;
    fbrSaleType: FbrSaleType | null;
    sroScheduleNo: string;
    sroItemSerialNo: string;
    fixedNotifiedValueOrRetailPrice: number | null;
    variants: ProductVariantDto[];
}

export interface ProductVariantDto {
    id?: string;
    productId?: string;
    sku: string;
    barcode: string;
    description: string;
    costPrice: number;
    sellingPrice: number;
    netWeight: number;
    grossWeight: number;
    length: number;
    width: number;
    height: number;
    imageUrl?: string | null;
    image?: File;
    isActive: boolean;
    removedImage: boolean;
    attributeValues: ProductAttributeValueDto[];
    initialStock: WareHouseStockDto[];
}

export interface ProductAttributeValueDto {
    attributeDefinitionId?: number | null;
    attributeName?: string;
    attributeValueId?: number | null;
    value?: string;
}

export interface WareHouseStockDto {
    warehouseId: number | null;
    warehouseLocationId: number | null;
    warehouseName: string;
    warehouseLocationName: string;
    quantity: number;
    unitCost: number;
}

export interface ProductSearchDTO {
    productId: string | null;
    productType: ProductType | null;
    productCategoryId: number | null;
    brandId: number | null;
    isActive: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
}
export interface ProductListDTO {
    id: string;
    productName: string;
    productNumber: string;
    productNumberInteger: number;
    productType: string;
    uom: string;
    productCategory: string;
    brand: string;
    isActive: boolean;
    createdAt: Date;
    variantCount: number;
    totalAvailableStock: number
}
export enum UOM {
    Piece = 1,
    Kilogram = 2,
    Gram = 3,
    Liter = 4,
    Milliliter = 5,
    Meter = 6,
    Centimeter = 7,
    Inch = 8,
    Foot = 9,
    Yard = 10,
    Pack = 11,
    Box = 12,
    Dozen = 13
}
export enum ProductType {
    Finished = 1,
    Raw = 2,
    Service = 3,
    SemiFinished = 4,
    Parts = 5

}
export interface AttributeDefinitionDropdown {
    id: number;
    name: string;
    values: AttributeValueOption[];
}
export interface AttributeValueOption {
    id: number;
    value: string;
    code: string;
}

export enum FbrSaleType {
    GoodsAtStandardRate = 1,
    ThirdScheduleGoods = 2,
    GoodsAtReducedRate = 3,
    ExemptGoods = 4,
    GoodsAtZeroRate = 5,
    SteelMeltingAndReRolling = 6,
    ShipBreaking = 7,
    CottonGinners = 8,
    TelecommunicationServices = 9,
    TollManufacturing = 10,
    PetroleumProducts = 11,
    ElectricitySupplyToRetailers = 12,
    GasToCngStations = 13,
    MobilePhones = 14,
    ProcessingOrConversionOfGoods = 15,
    GoodsFedInStMode = 16,
    ServicesFedInStMode = 17,
    Services = 18,
    ElectricVehicle = 19,
    CementOrConcreteBlock = 20,
    PotassiumChlorate = 21,
    CngSales = 22,
    Sro297Goods = 23,
    NonAdjustableSupplies = 24
}

export interface ProductFormLookups {
    warehouses: AutoDropdown[];
    categories: AutoDropdown[];
    brands: AutoDropdown[];
    attributeDefinitions: AttributeDefinitionDropdown[];
    enableEInvoice: boolean;
}


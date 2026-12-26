import { AutoDropdown, TaxDropDown } from '../Pagination.model';
import { ProductVariantSearchDto } from '../Inventory/ProductSearch.model';

export interface SalesInvoiceDto {
  id?: string;
  customerId: string | null;
  customerName?: string | null;
  salesManId: string | null;
  invoiceType: SalesInvoiceType;
  sourceModule: SalesInvoiceSourceModule;
  invoiceDate: string | null;
  invoiceDateUI: Date | null;
  dueDate: string | null;
  dueDateUI: Date | null;
  description: string | null;
  billingAddress: string | null;
  shippingAddress: string | null;
  customerReference: string | null;
  buyerName: string | null;
  creditDays: number;
  paymentMode: PaymentMode | null;
  cashReceived: number | null;
  changeAmount: number | null;
  transactionReference: string | null;
  lines: SalesInvoiceLineDto[];
  isEInvoiced: boolean;
  isEInvoicePending: boolean;
  eInvoice: SalesInvoiceEInvoiceDto | null;
}

export interface SalesInvoiceLineDto {
  id?: string;
  customerId?: string | null;
  customerName?: string | null;
  quantity: number | null;
  rate: number | null;
  discountPercentage: number | null;
  taxRate?: number | null;
  hsCode?: string | null;
  taxId: number | null;
  taxAmount: number | null;
  deliveredQuantity: number | null;
  returnedQuantity: number | null;
  sourceRowId: string | null;
  wareHouseId: number | null;
  warehouseLocationId: number | null;
  warehouseLocationName: string;
  productId: string | null;
  productVariantId: string | null;
  productName: string;
  barcode: string;
  uom: string;
  availableQuantity: number | null;
  selectedProductVariant?: ProductVariantSearchDto | null;
}

// Backend model is included for API parity. POS FBR/e-invoice interaction is not part of this UI.
export interface SalesInvoiceEInvoiceDto {
  id: string | null;
  provider: EInvoiceProvider;
  status: EInvoiceStatus;
  fbrInvoiceNumber: string | null;
  qrCodeData: string | null;
  documentType: string | null;
  invoiceDate: string | null;
  invoiceRefNo: string | null;
  buyerNtnOrCnic: string | null;
  buyerBusinessName: string | null;
  buyerProvince: string | null;
  buyerAddress: string | null;
  buyerRegistrationType: string | null;
  fbrDated: string | null;
  validationStatusCode: string | null;
  validationStatus: string | null;
  invoiceStatusesJson: string | null;
  isValidatedOnly: boolean;
  errorCode: string | null;
  errorMessage: string | null;
  retryCount: number;
  submittedAt: string | null;
  lastAttemptAt: string | null;
}

export interface SalesInvoiceFormLookupsDto {
  salesMen: AutoDropdown[];
  warehouses: AutoDropdown[];
  taxes: TaxDropDown[];
  enableNegativeStock: boolean;
  enableBarcode: boolean;
  enableLocations: boolean;
  enableEInvoice: boolean;
}

export interface SalesInvoiceList {
  id: string;
  customerName: string;
  salesInvoiceNumberDisplay: string;
  salesManName: string | null;
  invoiceDate: string;
  dueDate: string | null;
  status: SalesInvoiceStatus;
  paymentStatus: SalesInvoicePaymentStatus;
  deliveryStatus: SalesInvoiceDeliveryStatus;
  invoiceType: SalesInvoiceType;
  sourceModule: SalesInvoiceSourceModule;
  paymentMode: PaymentMode | null;
  totalQuantity: number;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;
  isEInvoiced: boolean;
  isEInvoicePending: boolean;
  eInvoiceStatus: EInvoiceStatus | null;
  fbrInvoiceNumber: string | null;
  eInvoiceErrorMessage: string | null;
  createdAt: string;
}

export interface PosSalesInvoiceListDto {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  customerName: string;
  paymentMode: PaymentMode | null;
  status: SalesInvoiceStatus;
  paymentStatus: SalesInvoicePaymentStatus;
  totalQuantity: number;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;
  fbrInvoiceNumber: string | null;
  createdAt: string;
}

export interface PosSalesInvoiceDto extends SalesInvoiceDto {
  invoiceType: SalesInvoiceType.Pos;
}
export interface SalesInvoiceSearch {
  id: string | null;
  customerId: string | null;
  invoiceType: SalesInvoiceType | null;
  sourceModule: SalesInvoiceSourceModule | null;
  status: SalesInvoiceStatus | null;
  paymentStatus: SalesInvoicePaymentStatus | null;
  deliveryStatus: SalesInvoiceDeliveryStatus | null;
  paymentMode: PaymentMode | null;
  fromDate: string | null;
  toDate: string | null;
  fromDateUI: Date | null;
  toDateUI: Date | null;
  isEInvoicePending: boolean | null;
  nextCursor: string | null;
  previousCursor: string | null;
}

export enum SalesInvoiceType {
  Standard = 0,
  Pos = 1,
}
export enum SalesInvoiceSourceModule {
  General = 0,
  SalesOrder = 1,
  OutwardGatePass = 2,
}
export enum SalesInvoiceStatus {
  Draft = 0,
  Approved = 1,
  Cancelled = 2,
}
export enum SalesInvoicePaymentStatus {
  Unpaid = 0,
  PartiallyPaid = 1,
  Paid = 2,
}
export enum SalesInvoiceDeliveryStatus {
  Open = 0,
  PartiallyDelivered = 1,
  FullyDelivered = 2,
  Cancelled = 3,
}
export enum PaymentMode {
  Cash = 1,
  Card = 2,
  BankTransfer = 3,
  DigitalWallet = 4,
  Cheque = 5,
  Credit = 6,
  Other = 7,
}
export enum EInvoiceProvider {
  Fbr = 0,
}
export enum EInvoiceStatus {
  Pending = 0,
  Submitted = 1,
  Failed = 2,
}

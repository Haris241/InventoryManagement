export interface PlatformAdminClient {
  id: number;
  name: string;
  email: string;
  phoneNo: string;
  fiscalStartMonth: number;
  createdAt: string;
  isActive: boolean;
  suspendedReason: string | null;
  suspendedAtUtc: string | null;
  userCount: number;
}

export interface PlatformModule {
  id: number;
  code: string;
  name: string;
  description: string | null;
  isFree: boolean;
  includedInTrial: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAtUtc: string;
  prices: PlatformModulePrice[];
}

export interface PlatformModuleRequest {
  id: number | null;
  code: string;
  name: string;
  description: string | null;
  isFree: boolean;
  includedInTrial: boolean;
  isActive: boolean;
  sortOrder: number;
}

export enum BillingCycle {
  Monthly = 1,
  Annual = 2,
}

export interface PlatformModulePrice {
  id: number;
  moduleId: number;
  moduleCode: string;
  moduleName: string;
  billingCycle: BillingCycle;
  billingCycleName: string;
  currencyCode: string;
  amount: number;
  discountPercent: number | null;
  finalAmount: number;
  effectiveFromUtc: string;
  effectiveToUtc: string | null;
  isActive: boolean;
}

export interface PlatformModulePriceRequest {
  id: number | null;
  moduleId: number | null;
  billingCycle: BillingCycle;
  currencyCode: string;
  amount: number;
  discountPercent: number | null;
  effectiveFromUtc: string;
  effectiveToUtc: string | null;
  isActive: boolean;
}

export interface PlatformAdminContact {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  company: string | null;
  subject: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface AdminClientSearch {
  isActive: boolean | null;
  search: string;
  nextCursor: string | null;
  previousCursor: string | null;
}

export interface AdminModuleSearch {
  isActive: boolean | null;
  search: string;
  nextCursor: string | null;
  previousCursor: string | null;
}

export interface AdminModulePriceSearch {
  moduleId: number | null;
  isActive: boolean | null;
  search: string;
  nextCursor: string | null;
  previousCursor: string | null;
}

export interface AdminContactSearch {
  isRead: boolean | null;
  search: string;
  nextCursor: string | null;
  previousCursor: string | null;
}

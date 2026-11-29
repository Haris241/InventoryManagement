export interface SalesManDto {
    id?: string;
    name: string;
    code: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    commissionRate: number;
    isActive: boolean;
    chartOfAccountId: number | null;
    chartOfAccountName: string;
}
export interface SalesManListDto {
    id: string;
    name: string;
    code: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    commissionRate: number;
    isActive: boolean;
    chartOfAccountName: string;
    createdAt: Date;
}
export interface SalesManSearch {
    id: string | null;
    isActive: boolean;
    nextCursor: string | null;
    previousCursor: string | null;

}
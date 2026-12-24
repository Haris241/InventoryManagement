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

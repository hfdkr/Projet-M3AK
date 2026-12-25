export type Lang = "en" | "fr" | "ar";
export type Localized = Record<Lang, string>;
export type LocalizedList = Record<Lang, string[]>;

export type User = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  city: string | null;
  role: "CITIZEN" | "ADMIN";
  isOnboarded: boolean;
  createdAt: string;
};

export type CategoryRef = { id: string; slug: string; name: Localized; description: Localized; icon: string };
export type Category = CategoryRef & { serviceCount: number };

export type ServiceSummary = {
  id: string;
  slug: string;
  name: Localized;
  summary: Localized;
  isRequestable: boolean;
  category: CategoryRef;
};
export type ServiceDetail = ServiceSummary & { requirements: LocalizedList; steps: LocalizedList; officialUrl: string | null };

export const STATUSES = ["SUBMITTED", "IN_REVIEW", "ACTION_REQUIRED", "APPROVED", "COMPLETED", "REJECTED", "CANCELLED"] as const;
export type RequestStatus = (typeof STATUSES)[number];

export type RequestSummary = {
  id: string;
  reference: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  service: { id: string; slug: string; name: Localized; category: CategoryRef };
};
export type HistoryEntry = {
  id: string;
  fromStatus: RequestStatus | null;
  toStatus: RequestStatus;
  note: string | null;
  createdAt: string;
  changedBy?: { fullName: string; role: User["role"] } | null;
};
export type RequestDetail = RequestSummary & {
  details: string;
  contactPhone: string;
  city: string;
  canCancel: boolean;
  history: HistoryEntry[];
};
export type Dashboard = {
  recentRequests: RequestSummary[];
  counts: { total: number; open: number; actionRequired: number; completed: number };
};

export type Person = { id: string; fullName: string };
export type AdminRequestSummary = RequestSummary & { user: Person };
export type AdminRequestDetail = Omit<RequestDetail, "canCancel"> & {
  user: Person & { email: string };
  allowedStatuses: RequestStatus[];
};
export type AdminUser = Person & { email: string; role: User["role"]; isActive: boolean; createdAt: string; _count: { requests: number } };
export type AdminCategory = CategoryRef & { sortOrder: number; isActive: boolean; _count: { services: number } };
export type AdminService = ServiceDetail & { categoryId: string; sortOrder: number; isActive: boolean; _count: { requests: number } };
export type BlockedIp = {
  id: string;
  ipAddress: string;
  reason: string;
  status: "ACTIVE" | "EXPIRED" | "RELEASED";
  requestCount: number;
  blockCount: number;
  blockedAt: string;
  expiresAt: string;
};
export type SecurityEvent = {
  id: string;
  type: string;
  ipAddress: string;
  method: string | null;
  path: string | null;
  detail: string | null;
  createdAt: string;
};

export type PageMeta = { page: number; pageSize: number; total: number; pageCount: number };
export type Page<T> = { items: T[]; meta: PageMeta };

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

/** How far a text was checked against the official source. */
export const TRUST_LEVELS = ["VERIFIED", "GENERAL", "PENDING"] as const;
export type TrustLevel = (typeof TRUST_LEVELS)[number];
export type Source = { title: string; url: string };
export type Provenance = { trust: TrustLevel; sources: Source[]; verifiedAt: string | null };

export type ServiceSummary = {
  id: string;
  slug: string;
  name: Localized;
  summary: Localized;
  isRequestable: boolean;
  trust: TrustLevel;
  category: CategoryRef;
};
type ServiceFields = ServiceSummary & Provenance & {
  requirements: LocalizedList;
  steps: LocalizedList;
  officialUrl: string | null;
  audience: Localized | null;
  eligibility: LocalizedList;
  fees: Localized | null;
  contact: { phone?: string; email?: string } | null;
};
export type ServiceDetail = ServiceFields & { related: ServiceSummary[]; guides: ArticleRef[] };
export type PopularService = ServiceSummary & { views: number };
export type SavedService = ServiceSummary & { savedAt: string };

export const ARTICLE_KINDS = ["GUIDE", "OPPORTUNITY", "INFORMATION"] as const;
export type ArticleKind = (typeof ARTICLE_KINDS)[number];
export type ArticleRef = { slug: string; kind: ArticleKind; title: Localized; summary: Localized };
export type ArticleSummary = ArticleRef & { id: string; trust: TrustLevel; verifiedAt: string | null; serviceSlugs: string[] };
export type Article = ArticleSummary & Provenance & { body: LocalizedList; services: ServiceSummary[]; updatedAt: string };

export type AppNotification = {
  id: string;
  status: RequestStatus;
  readAt: string | null;
  createdAt: string;
  request: { id: string; reference: string; service: { name: Localized } };
};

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
export type AdminService = ServiceFields & { categoryId: string; sortOrder: number; isActive: boolean; _count: { requests: number } };
export type AdminArticle = Omit<Article, "services"> & { isPublished: boolean; sortOrder: number };
export const MESSAGE_STATUSES = ["NEW", "IN_PROGRESS", "CLOSED"] as const;
export const MESSAGE_TOPICS = ["question", "problem", "content", "privacy", "other"] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];
export type MessageTopic = (typeof MESSAGE_TOPICS)[number];
export type AdminMessage = { id: string; reference: string; fullName: string; email: string; topic: MessageTopic; message: string; status: MessageStatus; createdAt: string };
export type AdminOverview = {
  requests: { byStatus: Partial<Record<RequestStatus, number>>; open: number; oldestWaiting: { id: string; reference: string; createdAt: string } | null };
  services: { byTrust: Partial<Record<TrustLevel, number>>; popular: PopularService[] };
  newMessages: number;
  users: number;
  security: { activeBlocks: number; dayEvents: number };
  activity: { id: string; toStatus: RequestStatus; createdAt: string; changedBy: { fullName: string } | null; request: { id: string; reference: string; service: { name: Localized } } }[];
};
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

export type PageMeta = { page: number; pageSize: number; total: number; pageCount: number; unread?: number };
export type Page<T> = { items: T[]; meta: PageMeta };

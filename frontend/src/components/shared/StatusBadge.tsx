import { useI18n } from "@/i18n/i18n";
import type { RequestStatus } from "@/types/api";

const TONES: Record<RequestStatus, string> = {
  SUBMITTED: "bg-majorelle-soft text-majorelle",
  IN_REVIEW: "bg-majorelle-soft text-majorelle",
  ACTION_REQUIRED: "bg-warning-soft text-warning",
  APPROVED: "bg-success-soft text-success",
  COMPLETED: "bg-success-soft text-success",
  REJECTED: "bg-danger-soft text-danger",
  CANCELLED: "bg-sunken text-muted",
};

export const Badge = ({ className, children }: { className: string; children: string }) => (
  <span className={`inline-flex items-center rounded-full px-3 py-1 text-small font-semibold whitespace-nowrap ${className}`}>{children}</span>
);

export function StatusBadge({ status }: { status: RequestStatus }) {
  const { t } = useI18n();
  return <Badge className={TONES[status]}>{t.status[status]}</Badge>;
}

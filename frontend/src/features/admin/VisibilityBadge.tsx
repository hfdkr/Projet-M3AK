import { Badge } from "@/components/shared/StatusBadge";
import { useI18n } from "@/i18n/i18n";

export function VisibilityBadge({ isActive }: { isActive: boolean }) {
  const { t } = useI18n();
  return <Badge className={isActive ? "bg-success-soft text-success" : "bg-sunken text-muted"}>{isActive ? t.admin.active : t.admin.hidden}</Badge>;
}

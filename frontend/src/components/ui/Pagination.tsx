import { useI18n } from "@/i18n/i18n";
import type { PageMeta } from "@/types/api";
import { Button } from "./Button";

export function Pagination({ meta, onPage }: { meta: PageMeta; onPage: (page: number) => void }) {
  const { t } = useI18n();
  if (meta.pageCount <= 1) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
      <Button variant="secondary" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>{t.common.previous}</Button>
      <span className="text-small text-muted">{t.common.pageOf(meta.page, meta.pageCount)}</span>
      <Button variant="secondary" disabled={meta.page >= meta.pageCount} onClick={() => onPage(meta.page + 1)}>{t.common.next}</Button>
    </div>
  );
}

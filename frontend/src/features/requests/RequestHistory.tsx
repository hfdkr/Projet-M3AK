import { StatusBadge } from "@/components/shared/StatusBadge";
import { useI18n } from "@/i18n/i18n";
import type { HistoryEntry } from "@/types/api";

/** Newest first: the latest message is what people come for. */
export function RequestHistory({ history }: { history: HistoryEntry[] }) {
  const { t, formatDateTime } = useI18n();
  return (
    <section className="card grid gap-4 p-6">
      <h2 className="text-h2">{t.requests.history}</h2>
      <ol className="grid gap-5 border-s-2 border-line ps-5">
        {history.toReversed().map(({ id, toStatus, note, createdAt, changedBy }) => (
          <li key={id} className="grid justify-items-start gap-1.5">
            <StatusBadge status={toStatus} />
            <p className="text-small text-muted"><time dateTime={createdAt}>{formatDateTime(createdAt)}</time>{changedBy && ` ${t.admin.by(changedBy.fullName)}`}</p>
            {note && <p className="rounded-control bg-sunken px-4 py-3 whitespace-pre-line"><strong className="sr-only">{t.requests.messageFromOffice}: </strong>{note}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}

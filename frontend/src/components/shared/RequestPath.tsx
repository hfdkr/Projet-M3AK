import { Icon } from "@/components/ui/Icon";
import { Khatam } from "@/components/ui/Khatam";
import { useI18n } from "@/i18n/i18n";
import type { RequestStatus } from "@/types/api";

/** How many of the four stars are reached. */
const REACHED: Record<RequestStatus, number> = { SUBMITTED: 1, IN_REVIEW: 2, ACTION_REQUIRED: 2, APPROVED: 3, REJECTED: 3, COMPLETED: 4, CANCELLED: 0 };
const TONE: Partial<Record<RequestStatus, string>> = { ACTION_REQUIRED: "text-saffron", REJECTED: "text-danger" };

/** M3ak's signature: a request travels along four zellige stars that fill as it advances. */
export function RequestPath({ status }: { status: RequestStatus }) {
  const { t } = useI18n();
  const reached = REACHED[status];
  const labels = [
    t.status.SUBMITTED,
    status === "ACTION_REQUIRED" ? t.status.ACTION_REQUIRED : t.status.IN_REVIEW,
    status === "REJECTED" ? t.status.REJECTED : t.status.APPROVED,
    t.status.COMPLETED,
  ];
  return (
    <ol aria-label={t.requests.progress} className="grid grid-cols-4">
      {labels.map((label, index) => {
        const isDone = index < reached;
        const isCurrent = index === reached - 1;
        const tone = isCurrent ? (TONE[status] ?? "text-brand") : isDone ? "text-brand" : "text-line-strong";
        return (
          <li key={index} aria-current={isCurrent ? "step" : undefined} className="relative grid justify-items-center gap-2 text-center">
            {index > 0 && (
              <span aria-hidden="true" className="absolute end-1/2 top-[1.0625rem] h-0.5 w-full bg-line">
                <span className={`block h-full origin-left bg-brand transition-transform duration-500 rtl:origin-right ${isDone ? "scale-x-100" : "scale-x-0"}`} />
              </span>
            )}
            <Khatam filled={isDone} className={`z-10 size-9 transition-colors duration-500 ${tone}`}>
              {isDone && <Icon name={isCurrent && TONE[status] ? "alert" : "check"} className={`size-4.5 ${status === "ACTION_REQUIRED" && isCurrent ? "text-[#0e1f17]" : "text-on-brand"}`} />}
            </Khatam>
            <span className={`text-caption font-semibold sm:text-small ${isDone ? "text-ink" : "text-muted"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

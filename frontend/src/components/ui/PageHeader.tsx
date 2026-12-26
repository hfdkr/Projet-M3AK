import { useEffect, type ReactNode } from "react";
import { Link } from "@/lib/navigation";
import { useI18n } from "@/i18n/i18n";
import { Icon } from "./Icon";

export function useTitle(title: string) {
  const { t } = useI18n();
  useEffect(() => {
    document.title = title === t.brand ? title : `${title} | ${t.brand}`;
  }, [title, t.brand]);
}

type Props = { title: string; lead?: ReactNode; action?: ReactNode; back?: { to: string; label: string } };

export function PageHeader({ title, lead, action, back }: Props) {
  useTitle(title);
  return (
    <header className="grid gap-3">
      {back && (
        <Link to={back.to} viewTransition className="inline-flex min-h-11 w-fit items-center gap-1.5 font-semibold text-brand hover:underline">
          <Icon name="arrow" className="size-4 -scale-x-100 rtl:scale-x-100" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid max-w-2xl min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
          <h1>{title}</h1>
          {lead && <p className="text-lead text-muted">{lead}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}

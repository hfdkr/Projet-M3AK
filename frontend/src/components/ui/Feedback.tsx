import type { ReactNode } from "react";
import { useI18n } from "@/i18n/i18n";
import { useErrorText } from "@/lib/errors";
import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";
import { Khatam } from "./Khatam";

const TONES = {
  info: { box: "bg-majorelle-soft text-ink", icon: "text-majorelle", name: "info" },
  success: { box: "bg-success-soft text-ink", icon: "text-success", name: "check" },
  warning: { box: "bg-warning-soft text-ink", icon: "text-warning", name: "alert" },
  danger: { box: "bg-danger-soft text-ink", icon: "text-danger", name: "alert" },
} as const;

export function Alert({ tone = "info", title, children }: { tone?: keyof typeof TONES; title?: string; children?: ReactNode }) {
  const { box, icon, name } = TONES[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={`flex gap-3 rounded-card p-4 ${box}`}>
      <Icon name={name} className={`mt-0.5 size-5 ${icon}`} />
      <div className="grid gap-1">
        {title && <p className="font-bold">{title}</p>}
        {children && <div>{children}</div>}
      </div>
    </div>
  );
}

type EmptyStateProps = { icon: IconName; title: string; text?: string; action?: ReactNode; isPage?: boolean };

/** `isPage`: it stands for the whole page, so its title is the main heading. */
export function EmptyState({ icon, title, text, action, isPage = false }: EmptyStateProps) {
  const Heading = isPage ? "h1" : "h2";
  return (
    <div className="card grid justify-items-center gap-3 px-6 py-12 text-center">
      <Khatam className="size-16 text-brand-soft"><Icon name={icon} className="size-7 text-brand" /></Khatam>
      <Heading className="text-h3">{title}</Heading>
      {text && <p className="max-w-md text-muted">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t } = useI18n();
  const errorText = useErrorText();
  return (
    <div role="alert" className="card grid justify-items-center gap-3 px-6 py-12 text-center">
      <Icon name="alert" className="size-8 text-danger" />
      <h2 className="text-h3">{t.errors.title}</h2>
      <p className="max-w-md text-muted">{errorText(error)}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}>{t.common.retry}</Button>}
    </div>
  );
}

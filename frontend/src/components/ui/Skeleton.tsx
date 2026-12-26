import type { ReactNode } from "react";
import { useI18n } from "@/i18n/i18n";

/** A placeholder block. Give it the size of what it stands for, so nothing moves on arrival. */
export const Skeleton = ({ className = "" }: { className?: string }) => <span aria-hidden="true" className={`skeleton block ${className}`} />;

/** Wraps a group of skeletons and announces it once to screen readers. */
export function LoadingRegion({ children, className }: { children: ReactNode; className?: string }) {
  const { t } = useI18n();
  return (
    <div role="status" className={className}>
      <span className="sr-only">{t.common.loading}</span>
      {children}
    </div>
  );
}

export const repeat = (count: number, render: (index: number) => ReactNode) => Array.from({ length: count }, (_, index) => render(index));

/** Shown while the code of a page loads: the title, then a neutral block. */
export function PageSkeleton() {
  return (
    <LoadingRegion className="shell grid gap-6 py-10">
      <Skeleton className="h-10 w-64 max-w-full" />
      <Skeleton className="h-5 w-96 max-w-full" />
      <Skeleton className="h-72 rounded-card" />
    </LoadingRegion>
  );
}

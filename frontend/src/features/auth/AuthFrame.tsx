import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { Khatam } from "@/components/ui/Khatam";
import { Lattice } from "@/components/shared/Lattice";
import { useTitle } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";

export function AuthFrame({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  const { t } = useI18n();
  useTitle(title);
  return (
    <div className="shell grid items-stretch gap-8 py-8 md:py-14 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-16">
      <aside className="relative hidden overflow-hidden rounded-card bg-cobalt p-10 text-white lg:grid lg:content-end lg:gap-8">
        <Lattice className="absolute inset-0 size-full text-white/20 [mask-image:linear-gradient(black_35%,transparent_60%)]" />
        <p className="relative font-display text-section font-semibold">{t.footer.tagline}</p>
        <ul className="relative grid gap-4">
          {t.auth.promises.map((promise) => (
            <li key={promise} className="flex items-center gap-3 text-lead">
              <Khatam className="size-7 text-honey"><Icon name="check" className="size-4 text-night" /></Khatam>
              {promise}
            </li>
          ))}
        </ul>
      </aside>
      <div className="grid content-start gap-6 lg:py-6">
        <header className="grid gap-2">
          <h1>{title}</h1>
          {lead && <p className="text-lead text-muted">{lead}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}

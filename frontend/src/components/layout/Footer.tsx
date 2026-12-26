import { Logo } from "@/components/ui/Khatam";
import { Lattice } from "@/components/shared/Lattice";
import { useI18n } from "@/i18n/i18n";
import { Link } from "@/lib/navigation";
import { InstallButton } from "./InstallButton";
import { siteMap } from "./links";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="on-dark relative mt-auto overflow-hidden bg-night text-white">
      <Lattice className="absolute inset-0 size-full text-white/6" />
      <div className="shell relative grid gap-10 py-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,3fr)] md:py-16">
        <div className="grid content-start gap-4">
          <Logo name={t.brand} isOnDark />
          <p className="max-w-xs text-lead">{t.footer.tagline}</p>
          <InstallButton />
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
          {siteMap(t).map(({ title, items }) => (
            <nav key={title} aria-label={title}>
              <h2 className="font-sans text-small font-medium text-white/70">{title}</h2>
              <ul className="mt-1">
                {items.map(({ to, label }) => (
                  <li key={to}><Link to={to} viewTransition className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="border-t border-white/20 pt-6 text-small text-white/80 md:col-span-2">{t.footer.data}</p>
      </div>
    </footer>
  );
}

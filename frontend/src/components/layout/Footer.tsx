import { Link } from "react-router";
import { Logo } from "@/components/ui/Khatam";
import { useI18n } from "@/i18n/i18n";

export function Footer() {
  const { t } = useI18n();
  const groups = [
    { title: t.footer.explore, links: [["/services", t.nav.services], ["/transport", t.nav.transport], ["/emergency", t.nav.emergency]] },
    { title: t.footer.support, links: [["/help", t.nav.help], ["/assistant", t.nav.assistant]] },
  ];
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="shell grid gap-8 py-10 sm:grid-cols-[2fr_1fr_1fr]">
        <div className="grid content-start gap-3">
          <Logo name={t.brand} />
          <p className="font-semibold">{t.footer.tagline}</p>
          <p className="max-w-md text-small text-muted">{t.footer.data}</p>
        </div>
        {groups.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="text-small font-bold tracking-normal text-muted">{title}</h2>
            <ul className="mt-1">
              {links.map(([to, label]) => (
                <li key={to}><Link to={to} viewTransition className="inline-flex min-h-10 items-center font-medium hover:text-brand hover:underline">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}

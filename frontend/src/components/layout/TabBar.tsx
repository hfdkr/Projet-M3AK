import { NavLink } from "react-router";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useSession } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";

/** Phones: the four places people go to, within reach of the thumb. */
export function TabBar() {
  const { t } = useI18n();
  const { user } = useSession();
  const tabs: { to: string; icon: IconName; label: string }[] = [
    { to: user ? "/dashboard" : "/", icon: "home", label: t.nav.home },
    { to: "/services", icon: "grid", label: t.nav.services },
    user ? { to: "/requests", icon: "list", label: t.nav.requests } : { to: "/assistant", icon: "chat", label: t.nav.assistant },
    { to: "/help", icon: "help", label: t.nav.help },
  ];
  return (
    <nav aria-label={t.nav.main} className="sticky bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabs.map(({ to, icon, label }) => (
        <NavLink key={to} to={to} end={to === "/"} viewTransition className="group grid min-h-16 content-center justify-items-center gap-0.5 text-caption font-semibold text-muted aria-[current=page]:text-brand">
          <span className="grid h-7 w-14 place-items-center rounded-full transition-colors group-aria-[current=page]:bg-brand-soft"><Icon name={icon} /></span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

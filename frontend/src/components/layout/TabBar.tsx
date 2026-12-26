import { useCallback, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useSession } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";
import { NavLink } from "@/lib/navigation";
import type { NavItem } from "./links";
import { MenuSheet } from "./MenuSheet";

const TAB = "group grid min-h-15 content-center justify-items-center gap-0.5 text-[0.75rem] leading-tight font-medium text-muted aria-[current=page]:font-semibold aria-[current=page]:text-brand";
const MARK = "grid h-7 w-12 place-items-center rounded-control transition-colors group-aria-[current=page]:bg-brand-soft";

/** Phones and tablets: the places people go to, within reach of the thumb. */
export function TabBar() {
  const { t } = useI18n();
  const { user } = useSession();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const tabs: NavItem[] = [
    { to: user ? "/dashboard" : "/", icon: "home", label: t.nav.home },
    { to: "/services", icon: "grid", label: t.nav.services },
    { to: "/nearby", icon: "pin", label: t.nav.map },
    user ? { to: "/requests", icon: "list", label: t.nav.requestsShort } : { to: "/guides", icon: "book", label: t.nav.guides },
  ];
  return (
    <>
      <nav aria-label={t.nav.main} className="sticky bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="mx-auto grid max-w-2xl grid-cols-5">
          {tabs.map(({ to, icon, label }) => (
            <NavLink key={to} to={to} end={to === "/"} viewTransition className={TAB}><span className={MARK}><Icon name={icon} /></span>{label}</NavLink>
          ))}
          <button type="button" aria-haspopup="dialog" aria-expanded={isMenuOpen} onClick={() => setMenuOpen(true)} className={TAB}><span className={MARK}><Icon name="menu" /></span>{t.nav.menu}</button>
        </div>
      </nav>
      <MenuSheet isOpen={isMenuOpen} onClose={closeMenu} />
    </>
  );
}

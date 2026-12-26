import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Khatam";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";
import { Link, NavLink } from "@/lib/navigation";
import { AccountMenu } from "./AccountMenu";
import { LanguageMenu } from "./LanguageMenu";
import { NotificationBell } from "./NotificationBell";
import { ThemeToggle } from "./ThemeToggle";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `relative inline-flex h-16 items-center text-nav font-medium whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-1 ${
    isActive ? "text-brand after:bg-brand" : "text-ink hover:text-brand"
  }`;

export function Header() {
  const { t } = useI18n();
  const { user } = useSession();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="shell flex h-16 items-center gap-1">
        <Link to={user ? "/dashboard" : "/"} viewTransition className="flex min-h-11 items-center" aria-label={`${t.brand}, ${t.nav.home}`}><Logo name={t.brand} isCompact={Boolean(user)} /></Link>
        <nav aria-label={t.nav.main} className="ms-6 hidden items-center gap-5 lg:flex min-[84rem]:gap-7">
          <NavLink to="/services" viewTransition className={linkClass}>{t.nav.services}</NavLink>
          <NavLink to="/guides" viewTransition className={linkClass}>{t.nav.guides}</NavLink>
          <NavLink to="/nearby" viewTransition className={linkClass}>{t.nav.nearby}</NavLink>
          {user ? <NavLink to="/requests" viewTransition className={linkClass}>{t.nav.requests}</NavLink> : <NavLink to="/how-it-works" viewTransition className={linkClass}>{t.nav.howItWorks}</NavLink>}
          <NavLink to="/help" viewTransition className={linkClass}>{t.nav.help}</NavLink>
        </nav>
        <div className="ms-auto flex items-center gap-0.5 sm:gap-1">
          <NavLink
            to="/emergency"
            viewTransition
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control px-2 text-nav font-semibold text-danger hover:bg-danger-soft aria-[current=page]:bg-danger-soft sm:px-3"
          >
            <Icon name="phone" className="size-4.5" />
            <span className="max-sm:sr-only lg:max-xl:sr-only">{t.nav.emergency}</span>
          </NavLink>
          <LanguageMenu />
          <span className="hidden sm:block"><ThemeToggle /></span>
          {user === undefined && <Skeleton className="size-9 rounded-full" />}
          {user === null && (
            <>
              <Link to="/login" viewTransition className={buttonClass("quiet", "whitespace-nowrap max-lg:px-3")}><Icon name="user" className="size-5 min-[26rem]:hidden" /><span className="max-[26rem]:sr-only">{t.nav.login}</span></Link>
              <Link to="/signup" viewTransition className={buttonClass("primary", "whitespace-nowrap max-xl:hidden")}>{t.nav.signup}</Link>
            </>
          )}
          {user && <><NotificationBell user={user} /><AccountMenu user={user} /></>}
        </div>
      </div>
    </header>
  );
}

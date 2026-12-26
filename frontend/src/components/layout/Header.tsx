import { Link, NavLink } from "react-router";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Khatam";
import { Skeleton } from "@/components/ui/Skeleton";
import { useSession } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";
import { AccountMenu } from "./AccountMenu";
import { LanguageMenu } from "./LanguageMenu";
import { ThemeToggle } from "./ThemeToggle";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `relative inline-flex h-16 items-center font-semibold transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:rounded-t-full ${
    isActive ? "text-brand after:bg-brand" : "text-muted hover:text-ink"
  }`;

export function Header() {
  const { t } = useI18n();
  const { user } = useSession();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="shell flex h-16 items-center gap-2">
        <Link to={user ? "/dashboard" : "/"} viewTransition aria-label={`${t.brand}, ${t.nav.home}`}><Logo name={t.brand} /></Link>
        <nav aria-label={t.nav.main} className="ms-8 hidden items-center gap-7 md:flex">
          {user && <NavLink to="/dashboard" viewTransition className={linkClass}>{t.nav.home}</NavLink>}
          <NavLink to="/services" viewTransition className={linkClass}>{t.nav.services}</NavLink>
          {user && <NavLink to="/requests" viewTransition className={linkClass}>{t.nav.requests}</NavLink>}
          <NavLink to="/help" viewTransition className={linkClass}>{t.nav.help}</NavLink>
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <NavLink
            to="/emergency"
            viewTransition
            className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold text-danger hover:bg-danger-soft aria-[current=page]:bg-danger-soft"
          >
            <Icon name="phone" className="size-4.5" />
            <span className="max-sm:sr-only">{t.nav.emergency}</span>
          </NavLink>
          <LanguageMenu />
          <span className="hidden sm:block"><ThemeToggle /></span>
          {user === undefined && <Skeleton className="size-9 rounded-full" />}
          {user === null && (
            <>
              <Link to="/login" viewTransition className={buttonClass("quiet", "max-md:px-3")}>{t.nav.login}</Link>
              <Link to="/signup" viewTransition className={buttonClass("primary", "max-lg:hidden")}>{t.nav.signup}</Link>
            </>
          )}
          {user && <AccountMenu user={user} />}
        </div>
      </div>
    </header>
  );
}

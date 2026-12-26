import { Outlet } from "react-router";
import { NavLink } from "@/lib/navigation";
import { Alert } from "@/components/ui/Feedback";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useUser } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";

export function AdminLayout() {
  const { t } = useI18n();
  const user = useUser();
  if (user.role !== "ADMIN") return <div className="shell page"><Alert tone="danger">{t.errors.codes.FORBIDDEN}</Alert></div>;

  const sections: { to: string; icon: IconName; label: string }[] = [
    { to: "/admin", icon: "home", label: t.admin.overview },
    { to: "/admin/requests", icon: "list", label: t.admin.requests },
    { to: "/admin/services", icon: "grid", label: t.admin.services },
    { to: "/admin/categories", icon: "registry", label: t.admin.categories },
    { to: "/admin/articles", icon: "book", label: t.admin.articles },
    { to: "/admin/messages", icon: "mail", label: t.admin.messages },
    { to: "/admin/users", icon: "user", label: t.admin.users },
    { to: "/admin/security", icon: "shield", label: t.admin.security },
  ];
  return (
    <div className="shell grid gap-6 py-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
      <nav aria-label={t.admin.nav} className="flex gap-1 overflow-x-auto lg:sticky lg:top-24 lg:grid lg:content-start lg:self-start">
        {sections.map(({ to, icon, label }) => (
          <NavLink key={to} to={to} end={to === "/admin"} viewTransition className="flex min-h-11 shrink-0 items-center gap-3 rounded-control px-3 font-semibold text-muted hover:bg-sunken aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand">
            <Icon name={icon} />{label}
          </NavLink>
        ))}
      </nav>
      <div className="grid min-w-0 content-start gap-6"><Outlet /></div>
    </div>
  );
}

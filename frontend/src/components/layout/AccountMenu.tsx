import { Icon } from "@/components/ui/Icon";
import { Menu, menuItemClass } from "@/components/ui/Menu";
import { useSignOut } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";
import { Link } from "@/lib/navigation";
import type { User } from "@/types/api";
import { accountLinks } from "./links";

const initialsOf = (name: string) => name.split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("");

export function AccountMenu({ user }: { user: User }) {
  const { t } = useI18n();
  const signOut = useSignOut();
  const avatar = <span className="grid size-9 place-items-center rounded-full bg-brand text-small font-semibold text-on-brand">{initialsOf(user.fullName)}</span>;
  return (
    <Menu label={`${t.nav.account}, ${initialsOf(user.fullName)}`} trigger={avatar}>
      {(close) => (
        <>
          <p className="border-b border-line px-3 pt-2 pb-3"><span className="block font-semibold">{user.fullName}</span><bdi className="text-small text-muted">{user.email}</bdi></p>
          {accountLinks(t, user.role === "ADMIN").map(({ to, icon, label }) => (
            <Link key={to} to={to} viewTransition onClick={close} className={menuItemClass}><Icon name={icon} />{label}</Link>
          ))}
          <button type="button" disabled={signOut.isPending} className={`${menuItemClass} border-t border-line`} onClick={() => signOut.mutate()}>
            <Icon name="logout" />{t.nav.logout}
          </button>
        </>
      )}
    </Menu>
  );
}

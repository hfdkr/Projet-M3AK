import { Link } from "react-router";
import { Icon } from "@/components/ui/Icon";
import { Menu, menuItemClass } from "@/components/ui/Menu";
import { useSignOut } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";
import type { User } from "@/types/api";

const initialsOf = (name: string) => name.split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("");

export function AccountMenu({ user }: { user: User }) {
  const { t } = useI18n();
  const signOut = useSignOut();
  const avatar = <span className="grid size-9 place-items-center rounded-full bg-brand text-small font-bold text-on-brand">{initialsOf(user.fullName)}</span>;
  return (
    <Menu label={`${t.nav.account}, ${initialsOf(user.fullName)}`} trigger={avatar}>
      {(close) => (
        <>
          <p className="border-b border-line px-3 pt-2 pb-3"><span className="block font-bold">{user.fullName}</span><bdi className="text-small text-muted">{user.email}</bdi></p>
          <Link to="/profile" viewTransition onClick={close} className={menuItemClass}><Icon name="user" />{t.nav.profile}</Link>
          {user.role === "ADMIN" && <Link to="/admin" viewTransition onClick={close} className={menuItemClass}><Icon name="shield" />{t.nav.admin}</Link>}
          <button type="button" disabled={signOut.isPending} className={menuItemClass} onClick={() => signOut.mutate()}>
            <Icon name="logout" />{t.nav.logout}
          </button>
        </>
      )}
    </Menu>
  );
}

import { useQuery } from "@tanstack/react-query";
import { Icon } from "@/components/ui/Icon";
import { notificationsQuery } from "@/features/notifications/queries";
import { useI18n } from "@/i18n/i18n";
import { NavLink } from "@/lib/navigation";
import type { User } from "@/types/api";

export function NotificationBell({ user }: { user: User }) {
  const { t } = useI18n();
  const { data } = useQuery(notificationsQuery(user.id, 1));
  const unread = data?.meta.unread ?? 0;
  return (
    <NavLink to="/notifications" viewTransition aria-label={t.notifications.unread(unread)} className="relative grid size-11 place-items-center rounded-control hover:bg-sunken aria-[current=page]:bg-brand-soft">
      <Icon name="bell" />
      {unread > 0 && <span aria-hidden="true" className="absolute end-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-[0.6875rem] font-semibold text-surface">{unread > 9 ? "9+" : unread}</span>}
    </NavLink>
  );
}

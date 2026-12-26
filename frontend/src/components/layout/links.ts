import type { IconName } from "@/components/ui/Icon";
import type { Dictionary } from "@/i18n/en";

export type NavItem = { to: string; icon: IconName; label: string };
export type NavGroup = { title: string; items: NavItem[] };

/** Every public place of the site. The footer and the phone menu both show this list. */
export const siteMap = (t: Dictionary): NavGroup[] => [
  {
    title: t.footer.explore,
    items: [
      { to: "/services", icon: "grid", label: t.nav.services },
      { to: "/guides", icon: "book", label: t.nav.guides },
      { to: "/nearby", icon: "pin", label: t.nav.nearby },
      { to: "/transport", icon: "route", label: t.nav.transport },
      { to: "/emergency", icon: "phone", label: t.nav.emergency },
    ],
  },
  {
    title: t.footer.support,
    items: [
      { to: "/how-it-works", icon: "list", label: t.nav.howItWorks },
      { to: "/help", icon: "help", label: t.nav.help },
      { to: "/assistant", icon: "chat", label: t.nav.assistant },
      { to: "/contact", icon: "mail", label: t.nav.contact },
    ],
  },
  {
    title: t.footer.about,
    items: [
      { to: "/about", icon: "info", label: t.nav.about },
      { to: "/data", icon: "taxes", label: t.nav.data },
      { to: "/privacy", icon: "shield", label: t.nav.privacy },
      { to: "/terms", icon: "registry", label: t.nav.terms },
    ],
  },
];

export const accountLinks = (t: Dictionary, isAdmin: boolean): NavItem[] => [
  { to: "/dashboard", icon: "home", label: t.nav.dashboard },
  { to: "/requests", icon: "list", label: t.nav.requests },
  { to: "/saved", icon: "bookmark", label: t.nav.saved },
  { to: "/notifications", icon: "bell", label: t.nav.notifications },
  { to: "/profile", icon: "user", label: t.nav.profile },
  ...(isAdmin ? [{ to: "/admin", icon: "shield" as const, label: t.nav.admin }] : []),
];

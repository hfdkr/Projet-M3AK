import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/Icon";
import { useSession } from "@/features/auth/session";
import { LANGUAGES, useI18n } from "@/i18n/i18n";
import { NavLink, usePath, useSwitchLanguage } from "@/lib/navigation";
import { LANGS } from "./LanguageMenu";
import { accountLinks, siteMap } from "./links";
import { ThemeToggle } from "./ThemeToggle";

/** Phones and tablets: the whole site on one sheet that opens from the thumb. */
export function MenuSheet({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t, lang } = useI18n();
  const { user } = useSession();
  const { pathname } = usePath();
  const switchTo = useSwitchLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  const openedOn = useRef(pathname);

  useEffect(() => {
    const dialog = ref.current!;
    if (isOpen && !dialog.open) { openedOn.current = pathname; dialog.showModal(); }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen, pathname]);
  // A choice was made: the new page is behind the sheet.
  useEffect(() => {
    if (isOpen && openedOn.current !== pathname) onClose();
  }, [isOpen, pathname, onClose]);

  const groups = [...(user ? [{ title: t.nav.account, items: accountLinks(t, user.role === "ADMIN") }] : []), ...siteMap(t)];
  return (
    <dialog
      ref={ref}
      aria-labelledby="menu-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="sheet m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-card bg-surface text-ink"
    >
      <div className="shell grid gap-6 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between">
          <h2 id="menu-title">{t.nav.menu}</h2>
          <button type="button" aria-label={t.common.close} onClick={onClose} className="grid size-11 place-items-center rounded-control hover:bg-sunken"><Icon name="close" /></button>
        </div>
        <div className="flex items-center gap-2">
          <div role="group" aria-label={t.common.language} className="grid flex-1 grid-cols-3 rounded-control bg-sunken p-1">
            {LANGS.map((code) => (
              <button key={code} type="button" lang={code} aria-pressed={code === lang} onClick={() => void switchTo(code).catch(() => undefined)} className="min-h-11 rounded-control font-medium aria-pressed:bg-surface aria-pressed:font-semibold aria-pressed:text-brand">{LANGUAGES[code].label}</button>
            ))}
          </div>
          <ThemeToggle />
        </div>
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 md:grid-cols-3">
          {groups.map(({ title, items }) => (
            <nav key={title} aria-label={title}>
              <h3 className="text-small text-muted">{title}</h3>
              <ul className="grid grid-cols-2 gap-x-3 sm:grid-cols-1">
                {items.map(({ to, icon, label }) => (
                  <li key={to}>
                    <NavLink to={to} onClick={pathname === to ? onClose : undefined} className="flex min-h-12 items-center gap-3 font-medium aria-[current=page]:text-brand"><Icon name={icon} className="size-5 text-brand" /><span className="min-w-0">{label}</span></NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
    </dialog>
  );
}

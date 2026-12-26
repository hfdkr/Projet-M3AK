import { onlineManager } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import { useI18n } from "@/i18n/i18n";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { LanguageSync } from "./LanguageSync";
import { TabBar } from "./TabBar";

const useIsOnline = () => useSyncExternalStore((notify) => onlineManager.subscribe(notify), () => onlineManager.isOnline());

export function SiteLayout() {
  const { t } = useI18n();
  const isOnline = useIsOnline();
  return (
    <div className="flex min-h-dvh flex-col">
      <LanguageSync />
      <a href="#content" className="sr-only z-50 rounded-control bg-surface px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {t.common.skipToContent}
      </a>
      <p role="note" className="bg-night px-4 py-1.5 text-center text-caption text-white">{t.notice}</p>
      <Header />
      {!isOnline && <p role="status" className="bg-warning-soft px-4 py-2 text-center text-small font-semibold text-warning">{t.common.offline}</p>}
      <main id="content" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
      <TabBar />
      <ScrollRestoration />
    </div>
  );
}

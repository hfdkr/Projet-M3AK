import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { RouterProvider } from "react-router/dom";
import { ToastProvider } from "@/components/ui/Toast";
import { I18nProvider } from "@/i18n/i18n";
import type { Dictionary } from "@/i18n/en";
import { DAY, persister, queryClient, shouldPersist } from "@/lib/query";
import type { Lang } from "@/types/api";
import { router } from "./router";

/** Change this when the shape of a public answer changes: older caches are then ignored. */
const CACHE_VERSION = "1";

export function App({ lang, dictionary }: { lang: Lang; dictionary: Dictionary }) {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister, maxAge: DAY, buster: CACHE_VERSION, dehydrateOptions: { shouldDehydrateQuery: shouldPersist, shouldDehydrateMutation: () => false } }}
    >
      <I18nProvider lang={lang} dictionary={dictionary}>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </I18nProvider>
    </PersistQueryClientProvider>
  );
}

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { preloadOnIntent } from "@/app/preload";
import { sessionQuery } from "@/features/auth/session";
import { en } from "@/i18n/en";
import { loadDictionary, preferredLang } from "@/i18n/i18n";
import { langInPath } from "@/lib/navigation";
import { queryClient } from "@/lib/query";
import "@/styles/app.css";

// Asked at once, while the translation and the page load: private pages wait for this answer.
void queryClient.prefetchQuery(sessionQuery());
preloadOnIntent();

const wanted = langInPath(location.pathname) ?? preferredLang();
// A translation that cannot be downloaded must not leave a blank page.
const { lang, dictionary } = await loadDictionary(wanted).then(
  (loaded) => ({ lang: wanted, dictionary: loaded }),
  () => ({ lang: "en" as const, dictionary: en }),
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App lang={lang} dictionary={dictionary} />
  </StrictMode>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => void navigator.serviceWorker.register("/sw.js").catch(() => undefined));
}

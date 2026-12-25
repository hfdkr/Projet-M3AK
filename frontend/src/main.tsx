import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { initialLang, loadDictionary } from "@/i18n/i18n";
import "@/styles/app.css";

const lang = initialLang();
const dictionary = await loadDictionary(lang);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App lang={lang} dictionary={dictionary} />
  </StrictMode>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => void navigator.serviceWorker.register("/sw.js").catch(() => undefined));
}

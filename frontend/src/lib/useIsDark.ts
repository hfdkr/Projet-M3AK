import { useSyncExternalStore } from "react";

const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
};
/** Follows the theme button wherever it is pressed. */
export const useIsDark = () => useSyncExternalStore(subscribe, () => document.documentElement.classList.contains("dark"));

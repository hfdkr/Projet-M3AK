import { matchRoutes } from "react-router";
import { routes } from "./router";

/** Downloads the code of a page when someone points at, focuses or touches a link to it. */
export function preloadOnIntent() {
  const seen = new Set<string>();
  const preload = ({ target }: Event) => {
    const link = target instanceof Element && target.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.origin !== location.origin || seen.has(link.pathname)) return;
    seen.add(link.pathname);
    for (const { route } of matchRoutes(routes, link.pathname) ?? []) {
      // A failed download is not reported here: following the link will try again and say so.
      if (typeof route.lazy === "function") void route.lazy().catch(() => undefined);
    }
  };
  for (const type of ["pointerover", "focusin"]) document.addEventListener(type, preload, { passive: true });
}

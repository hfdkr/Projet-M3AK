/**
 * Addresses carry the language: /fr/services. The rest of the app writes "/services" and these
 * versions of the router's links add the prefix, so no page has to think about it.
 */
import { useCallback } from "react";
import {
  Link as RouterLink, NavLink as RouterNavLink, Navigate as RouterNavigate, useLocation, useNavigate as useRouterNavigate,
  type LinkProps, type NavLinkProps, type NavigateOptions, type NavigateProps,
} from "react-router";
import { isLang, loadDictionary, useI18n } from "@/i18n/i18n";
import { savePreference } from "@/lib/preferences";
import type { Lang } from "@/types/api";

export type { LinkProps };

/** The language in an address, or undefined. */
export function langInPath(pathname: string): Lang | undefined {
  const first = pathname.split("/")[1];
  return isLang(first) ? first : undefined;
}
export const withoutLang = (pathname: string) => (langInPath(pathname) ? pathname.slice(3) || "/" : pathname);
export const withLang = (lang: Lang, path: string) => `/${lang}${path === "/" ? "" : path}`;

/** Where we are, without the language. */
export function usePath() {
  const { pathname, search } = useLocation();
  return { pathname: withoutLang(pathname), search };
}

function useLocalize() {
  const { pathname } = useLocation();
  const { lang } = useI18n();
  const current = langInPath(pathname) ?? lang;
  return useCallback((to: LinkProps["to"]) => (typeof to === "string" && to.startsWith("/") && !langInPath(to) ? withLang(current, to) : to), [current]);
}

export function Link({ to, ...rest }: LinkProps) {
  return <RouterLink to={useLocalize()(to)} {...rest} />;
}
export function NavLink({ to, ...rest }: NavLinkProps) {
  return <RouterNavLink to={useLocalize()(to)} {...rest} />;
}
export function Navigate({ to, ...rest }: NavigateProps) {
  return <RouterNavigate to={useLocalize()(to)} {...rest} />;
}
export function useNavigate() {
  const navigate = useRouterNavigate();
  const localize = useLocalize();
  return useCallback((to: string, options?: NavigateOptions) => navigate(localize(to), options), [navigate, localize]);
}

/** Same page, other language. What was typed in a form stays: the page is not opened again. */
export function useSwitchLanguage() {
  const navigate = useRouterNavigate();
  const { pathname, search } = useLocation();
  return async (lang: Lang) => {
    await loadDictionary(lang); // Offline and never downloaded: stay in the current language.
    savePreference("m3ak.language", lang);
    await navigate(withLang(lang, withoutLang(pathname)) + search, { replace: true, preventScrollReset: true });
  };
}

import { createBrowserRouter, redirect, type LoaderFunctionArgs, type RouteObject } from "react-router";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { RequireAuth } from "@/features/auth/RequireAuth";
import CataloguePage from "@/features/catalogue/CataloguePage";
import LandingPage from "@/features/landing/LandingPage";
import { isLang, preferredLang } from "@/i18n/i18n";
import { withLang } from "@/lib/navigation";
import { CrashPage } from "./CrashPage";

type PageModule = { default: React.ComponentType };

/**
 * Each page is its own file, downloaded when first visited. The two pages where most visits start are
 * part of the main file instead: they are small, and this saves a round trip before the first text.
 */
const page = (path: string, load: () => Promise<PageModule>): RouteObject => ({
  path,
  lazy: async () => ({ Component: (await load()).default }),
});

const info = () => import("@/features/pages/InfoPage");

/** "/services" becomes "/fr/services": old links and typed addresses keep working. */
function addLanguage({ request, params }: LoaderFunctionArgs) {
  if (isLang(params.lang)) return null;
  const { pathname, search } = new URL(request.url);
  return redirect(withLang(preferredLang(), pathname) + search);
}

export const routes: RouteObject[] = [
  {
    path: "/:lang?",
    loader: addLanguage,
    // Only the language segment matters here: no need to ask again after each navigation.
    shouldRevalidate: ({ currentParams, nextParams }) => currentParams.lang !== nextParams.lang,
    Component: SiteLayout,
    ErrorBoundary: CrashPage,
    HydrateFallback: PageSkeleton,
    children: [
      { index: true, Component: LandingPage },
      { path: "services", Component: CataloguePage },
      page("services/:slug", () => import("@/features/catalogue/ServicePage")),
      page("guides", () => import("@/features/guides/GuidesPage")),
      page("guides/:slug", () => import("@/features/guides/GuidePage")),
      page("nearby", () => import("@/features/nearby/NearbyPage")),
      page("transport", () => import("@/features/transport/TransportPage")),
      page("emergency", () => import("@/features/emergency/EmergencyPage")),
      page("assistant", () => import("@/features/assistant/AssistantPage")),
      page("help", () => import("@/features/help/HelpPage")),
      page("contact", () => import("@/features/contact/ContactPage")),
      page("how-it-works", info),
      page("about", info),
      page("data", info),
      page("privacy", info),
      page("terms", info),
      page("login", () => import("@/features/auth/LoginPage")),
      page("signup", () => import("@/features/auth/SignupPage")),
      page("forgot-password", () => import("@/features/auth/ForgotPasswordPage")),
      {
        Component: RequireAuth,
        children: [
          page("welcome", () => import("@/features/onboarding/WelcomePage")),
          page("dashboard", () => import("@/features/dashboard/DashboardPage")),
          page("services/:slug/request", () => import("@/features/requests/NewRequestPage")),
          page("requests", () => import("@/features/requests/RequestsPage")),
          page("requests/:id", () => import("@/features/requests/RequestPage")),
          page("saved", () => import("@/features/saved/SavedPage")),
          page("notifications", () => import("@/features/notifications/NotificationsPage")),
          page("profile", () => import("@/features/profile/ProfilePage")),
          {
            path: "admin",
            Component: AdminLayout,
            children: [
              { index: true, lazy: async () => ({ Component: (await import("@/features/admin/AdminOverviewPage")).default }) },
              page("requests", () => import("@/features/admin/AdminRequestsPage")),
              page("requests/:id", () => import("@/features/admin/AdminRequestPage")),
              page("services", () => import("@/features/admin/AdminServicesPage")),
              page("categories", () => import("@/features/admin/AdminCategoriesPage")),
              page("articles", () => import("@/features/admin/AdminArticlesPage")),
              page("messages", () => import("@/features/admin/AdminMessagesPage")),
              page("users", () => import("@/features/admin/AdminUsersPage")),
              page("security", () => import("@/features/admin/AdminSecurityPage")),
            ],
          },
        ],
      },
      page("*", () => import("./NotFoundPage")),
    ],
  },
];

export const router = createBrowserRouter(routes);

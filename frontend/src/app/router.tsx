import { createBrowserRouter, type RouteObject } from "react-router";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { RequireAuth } from "@/features/auth/RequireAuth";
import CataloguePage from "@/features/catalogue/CataloguePage";
import LandingPage from "@/features/landing/LandingPage";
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

export const routes: RouteObject[] = [
  {
    Component: SiteLayout,
    ErrorBoundary: CrashPage,
    HydrateFallback: PageSkeleton,
    children: [
      { path: "/", Component: LandingPage },
      { path: "/services", Component: CataloguePage },
      page("/services/:slug", () => import("@/features/catalogue/ServicePage")),
      page("/transport", () => import("@/features/transport/TransportPage")),
      page("/emergency", () => import("@/features/emergency/EmergencyPage")),
      page("/assistant", () => import("@/features/assistant/AssistantPage")),
      page("/help", () => import("@/features/help/HelpPage")),
      page("/login", () => import("@/features/auth/LoginPage")),
      page("/signup", () => import("@/features/auth/SignupPage")),
      page("/forgot-password", () => import("@/features/auth/ForgotPasswordPage")),
      {
        Component: RequireAuth,
        children: [
          page("/welcome", () => import("@/features/onboarding/WelcomePage")),
          page("/dashboard", () => import("@/features/dashboard/DashboardPage")),
          page("/services/:slug/request", () => import("@/features/requests/NewRequestPage")),
          page("/requests", () => import("@/features/requests/RequestsPage")),
          page("/requests/:id", () => import("@/features/requests/RequestPage")),
          page("/profile", () => import("@/features/profile/ProfilePage")),
          {
            path: "/admin",
            Component: AdminLayout,
            children: [
              { index: true, lazy: async () => ({ Component: (await import("@/features/admin/AdminRequestsPage")).default }) },
              page("requests/:id", () => import("@/features/admin/AdminRequestPage")),
              page("services", () => import("@/features/admin/AdminServicesPage")),
              page("categories", () => import("@/features/admin/AdminCategoriesPage")),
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

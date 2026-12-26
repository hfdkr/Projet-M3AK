import { Navigate, Outlet, useLocation } from "react-router";
import { ErrorState } from "@/components/ui/Feedback";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { UserContext, useSession } from "./session";

/** Convenience only: the API checks the session and the owner on every call. */
export function RequireAuth() {
  const { user, error, refetch } = useSession();
  const { pathname, search } = useLocation();
  if (user) return <UserContext value={user}><Outlet /></UserContext>;
  if (error) return <div className="shell py-10"><ErrorState error={error} onRetry={() => void refetch()} /></div>;
  if (user === undefined) return <PageSkeleton />;
  return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
}

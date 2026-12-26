import { ErrorState } from "@/components/ui/Feedback";
import { useRouteError } from "react-router";

/** Last resort for an unexpected error, or a page file that could not be downloaded. */
export function CrashPage() {
  return (
    <main className="shell page">
      <ErrorState error={useRouteError()} onRetry={() => window.location.reload()} />
    </main>
  );
}

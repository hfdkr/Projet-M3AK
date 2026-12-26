import { useSearchParams } from "react-router";
import { Link, Navigate } from "@/lib/navigation";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Input, PasswordInput } from "@/components/ui/Field";
import { useI18n } from "@/i18n/i18n";
import { useErrorText, useFieldErrors } from "@/lib/errors";
import { AuthFrame } from "./AuthFrame";
import { safeReturnPath, useSession, useSignIn } from "./session";

export default function SignupPage() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const { user } = useSession();
  const signUp = useSignIn("/auth/register");
  const errorText = useErrorText();
  const fieldError = useFieldErrors(signUp.error);
  const next = safeReturnPath(params.get("next"));
  const nextQuery = next ? `?next=${encodeURIComponent(next)}` : "";

  if (user) return <Navigate to={user.isOnboarded ? (next ?? "/dashboard") : `/welcome${nextQuery}`} replace />;

  return (
    <AuthFrame title={t.auth.signupTitle} lead={t.auth.signupLead}>
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          signUp.mutate({ fullName: String(data.get("fullName")), email: String(data.get("email")), password: String(data.get("password")) });
        }}
      >
        {signUp.error && <Alert tone="danger">{errorText(signUp.error)}</Alert>}
        <Input label={t.auth.fullName} name="fullName" autoComplete="name" required minLength={2} maxLength={120} error={fieldError("fullName")} />
        <Input label={t.auth.email} name="email" type="email" dir="ltr" autoComplete="username" required maxLength={254} error={fieldError("email")} />
        <PasswordInput label={t.auth.password} name="password" autoComplete="new-password" required minLength={10} maxLength={128} hint={t.auth.passwordHint} error={fieldError("password")} />
        <Button type="submit" pendingText={signUp.isPending && t.auth.creating}>{t.nav.signup}</Button>
      </form>
      <p className="text-muted">
        {t.auth.hasAccount} <Link to={`/login${nextQuery}`} className="font-semibold text-brand underline underline-offset-4">{t.nav.login}</Link>
      </p>
    </AuthFrame>
  );
}

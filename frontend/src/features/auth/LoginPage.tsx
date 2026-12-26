import { Link, Navigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Input, PasswordInput } from "@/components/ui/Field";
import { useI18n } from "@/i18n/i18n";
import { useErrorText, useFieldErrors } from "@/lib/errors";
import { AuthFrame } from "./AuthFrame";
import { safeReturnPath, useSession, useSignIn } from "./session";

export default function LoginPage() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const { user } = useSession();
  const signIn = useSignIn("/auth/login");
  const errorText = useErrorText();
  const fieldError = useFieldErrors(signIn.error);
  const next = safeReturnPath(params.get("next"));

  if (user) return <Navigate to={next ?? (user.role === "ADMIN" ? "/admin" : "/dashboard")} replace />;

  return (
    <AuthFrame title={t.auth.loginTitle} lead={next ? t.auth.signInFirst : t.auth.loginLead}>
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          signIn.mutate({ email: String(data.get("email")), password: String(data.get("password")) });
        }}
      >
        {signIn.error && <Alert tone="danger">{errorText(signIn.error)}</Alert>}
        <Input label={t.auth.email} name="email" type="email" dir="ltr" autoComplete="username" required error={fieldError("email")} />
        <PasswordInput label={t.auth.password} name="password" autoComplete="current-password" required error={fieldError("password")} />
        <Link to="/forgot-password" className="w-fit font-semibold text-brand underline-offset-4 hover:underline">{t.auth.forgot}</Link>
        <Button type="submit" pendingText={signIn.isPending && t.auth.signingIn}>{t.nav.login}</Button>
      </form>
      <p className="text-muted">
        {t.auth.noAccount}{" "}
        <Link to={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"} className="font-semibold text-brand underline underline-offset-4">{t.nav.signup}</Link>
      </p>
    </AuthFrame>
  );
}

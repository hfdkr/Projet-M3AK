import { ButtonLink } from "@/components/ui/Button";
import { useI18n } from "@/i18n/i18n";
import { AuthFrame } from "./AuthFrame";

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  return (
    <AuthFrame title={t.auth.forgotTitle}>
      <p>{t.auth.forgotText}</p>
      <p>{t.auth.forgotNext}</p>
      <div className="flex flex-wrap gap-3">
        <ButtonLink to="/login">{t.nav.login}</ButtonLink>
        <ButtonLink to="/signup" variant="secondary">{t.nav.signup}</ButtonLink>
      </div>
    </AuthFrame>
  );
}

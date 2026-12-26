import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { useI18n } from "@/i18n/i18n";
import { useErrorText } from "@/lib/errors";
import type { ServiceSummary } from "@/types/api";
import { useSaved } from "./queries";

export function SaveButton({ service }: { service: ServiceSummary }) {
  const { t, pick } = useI18n();
  const toast = useToast();
  const errorText = useErrorText();
  const { user, isSaved, isReady, toggle } = useSaved(service.id);
  if (user === null) {
    return <ButtonLink to={`/login?next=${encodeURIComponent(`/services/${service.slug}`)}`} variant="quiet"><Icon name="bookmark" />{t.saved.signIn}</ButtonLink>;
  }
  return (
    <>
      <Button variant="quiet" disabled={!isReady} aria-label={`${isSaved ? t.saved.remove : t.saved.save}: ${pick(service.name)}`} onClick={() => toggle.mutate(undefined, { onSuccess: () => toast(isSaved ? t.saved.removed : t.saved.added) })}>
        <Icon name="bookmark" className={`size-5 ${isSaved ? "fill-current" : ""}`} />{isSaved ? t.saved.isSaved : t.saved.save}
      </Button>
      {toggle.error && <p role="alert" className="text-small font-semibold text-danger">{errorText(toggle.error)}</p>}
    </>
  );
}

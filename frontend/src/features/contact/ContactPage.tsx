import { Alert } from "@/components/ui/Feedback";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useSession } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";
import { api, isTransient } from "@/lib/api";
import { useErrorText, useFieldErrors } from "@/lib/errors";
import { readForm } from "@/lib/forms";
import { useAction } from "@/lib/useAction";
import { MESSAGE_TOPICS } from "@/types/api";

type MessageBody = Record<"fullName" | "email" | "topic" | "message", string>;

export default function ContactPage() {
  const { t } = useI18n();
  const { user } = useSession();
  const errorText = useErrorText();
  const send = useAction({ mutationFn: (body: MessageBody) => api.post<{ reference: string }>("/messages", body) });
  const fieldError = useFieldErrors(send.error);
  return (
    <div className="shell page">
      <PageHeader title={t.contact.title} lead={t.contact.lead} />
      <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)]">
        {send.data ? (
          <div className="grid gap-5">
            <Alert tone="success" title={t.contact.sentTitle}>{t.contact.sentText} <bdi className="font-semibold">{send.data.reference}</bdi></Alert>
            <ButtonLink to="/services" variant="secondary" className="justify-self-start">{t.requests.explore}</ButtonLink>
          </div>
        ) : (
          // Remounted when the session arrives, so the name and email are filled in.
          <form key={user?.id} noValidate className="grid gap-5" onSubmit={(event) => send.mutate(readForm(event, "fullName", "email", "topic", "message"))}>
            {send.error && <Alert tone="danger">{errorText(send.error)}{isTransient(send.error) && ` ${t.contact.kept}`}</Alert>}
            <Input label={t.auth.fullName} name="fullName" autoComplete="name" required maxLength={120} defaultValue={user?.fullName} error={fieldError("fullName")} />
            <Input label={t.auth.email} name="email" type="email" dir="ltr" autoComplete="email" required maxLength={254} defaultValue={user?.email} hint={t.contact.emailHint} error={fieldError("email")} />
            <Select label={t.contact.topic} name="topic" defaultValue="question">{MESSAGE_TOPICS.map((topic) => <option key={topic} value={topic}>{t.contact.topics[topic]}</option>)}</Select>
            <Textarea label={t.contact.message} name="message" required minLength={10} maxLength={2000} rows={7} hint={t.contact.messageHint} error={fieldError("message")} />
            <Button type="submit" className="justify-self-start" pendingText={send.isPending && t.requests.sending}>{t.contact.send}</Button>
          </form>
        )}
        <aside className="grid gap-6">
          <section className="border-s-4 border-danger ps-5"><h2>{t.contact.urgentTitle}</h2><p className="mt-1 mb-3">{t.contact.urgentText}</p><ButtonLink to="/emergency" variant="danger">{t.nav.emergency}</ButtonLink></section>
          <section className="border-s-4 border-turquoise ps-5"><h2>{t.contact.officialTitle}</h2><p className="mt-1 mb-3">{t.contact.officialText}</p><ButtonLink to="/services/public-complaint" variant="secondary">{t.contact.officialLink}</ButtonLink></section>
        </aside>
      </div>
    </div>
  );
}

import { useRef, type ReactNode } from "react";
import { LANGS } from "@/components/layout/LanguageMenu";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Input, PasswordInput, Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import { useSignOut, useUpdateProfile, useUser } from "@/features/auth/session";
import { LANGUAGES, useI18n } from "@/i18n/i18n";
import { api } from "@/lib/api";
import { useErrorText, useFieldErrors } from "@/lib/errors";
import { readForm } from "@/lib/forms";
import { useSwitchLanguage } from "@/lib/navigation";
import type { Lang } from "@/types/api";
import { useAction } from "@/lib/useAction";

const Section = ({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) => (
  <section className="grid gap-4 border-t border-line py-8 lg:grid-cols-[18rem_minmax(0,34rem)] lg:gap-12">
    <div><h2 className="text-h2">{title}</h2>{lead && <p className="mt-1 text-muted">{lead}</p>}</div>
    <div>{children}</div>
  </section>
);

function DetailsForm() {
  const { t } = useI18n();
  const user = useUser();
  const update = useUpdateProfile();
  const toast = useToast();
  const errorText = useErrorText();
  const fieldError = useFieldErrors(update.error);
  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(event) => {
        const { fullName, phone, city } = readForm(event, "fullName", "phone", "city");
        update.mutate({ fullName, phone: phone || null, city: city || null }, { onSuccess: () => toast(t.common.saved) });
      }}
    >
      {update.error && <Alert tone="danger">{errorText(update.error)}</Alert>}
      <Input label={t.auth.fullName} name="fullName" autoComplete="name" required defaultValue={user.fullName} error={fieldError("fullName")} />
      <Input label={t.auth.email} name="email" dir="ltr" disabled defaultValue={user.email} hint={t.profile.emailNote} />
      <Input label={t.requests.phone} name="phone" type="tel" dir="ltr" autoComplete="tel" optional hint={t.requests.phoneHint} defaultValue={user.phone ?? ""} error={fieldError("phone")} />
      <Input label={t.requests.city} name="city" autoComplete="address-level2" optional defaultValue={user.city ?? ""} error={fieldError("city")} />
      <Button type="submit" className="justify-self-start" pendingText={update.isPending && t.common.saving}>{t.common.save}</Button>
    </form>
  );
}

function PasswordForm() {
  const { t } = useI18n();
  const form = useRef<HTMLFormElement>(null);
  const toast = useToast();
  const errorText = useErrorText();
  const change = useAction({
    mutationFn: (body: { currentPassword: string; password: string }) => api.post("/auth/password", body),
    onSuccess: () => {
      form.current?.reset();
      toast(t.profile.passwordChanged);
    },
  });
  const fieldError = useFieldErrors(change.error);
  return (
    <form
      ref={form}
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        change.mutate({ currentPassword: String(data.get("currentPassword")), password: String(data.get("password")) });
      }}
    >
      {change.error && <Alert tone="danger">{errorText(change.error)}</Alert>}
      <PasswordInput label={t.profile.currentPassword} name="currentPassword" autoComplete="current-password" required error={fieldError("currentPassword")} />
      <PasswordInput label={t.profile.newPassword} name="password" autoComplete="new-password" required minLength={10} maxLength={128} hint={t.auth.passwordHint} error={fieldError("password")} />
      <Button type="submit" className="justify-self-start" pendingText={change.isPending && t.common.saving}>{t.profile.changePassword}</Button>
    </form>
  );
}

export default function ProfilePage() {
  const { t, lang } = useI18n();
  const switchLanguage = useSwitchLanguage();
  const signOut = useSignOut();
  return (
    <div className="shell page">
      <div className="pb-8"><PageHeader title={t.profile.title} /></div>
      <Section title={t.profile.details} lead={t.profile.detailsLead}><DetailsForm /></Section>
      <Section title={t.profile.password} lead={t.profile.passwordLead}><PasswordForm /></Section>
      <Section title={t.profile.preferences}>
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Select label={t.common.language} name="language" value={lang} onChange={(event) => void switchLanguage(event.target.value as Lang).catch(() => undefined)}>
              {LANGS.map((code) => <option key={code} value={code}>{LANGUAGES[code].label}</option>)}
            </Select>
          </div>
          <ThemeToggle />
        </div>
      </Section>
      <Section title={t.profile.session}>
        <Button variant="secondary" disabled={signOut.isPending} onClick={() => signOut.mutate()}>{t.nav.logout}</Button>
      </Section>
    </div>
  );
}

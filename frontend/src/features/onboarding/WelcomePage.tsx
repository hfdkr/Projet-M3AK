import { useState } from "react";
import { useSearchParams } from "react-router";
import { useNavigate } from "@/lib/navigation";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { Khatam } from "@/components/ui/Khatam";
import { useTitle } from "@/components/ui/PageHeader";
import { safeReturnPath, useUpdateProfile, useUser } from "@/features/auth/session";
import { TopicGrid } from "@/features/catalogue/TopicGrid";
import { useI18n } from "@/i18n/i18n";
import { useErrorText, useFieldErrors } from "@/lib/errors";
import { readForm } from "@/lib/forms";

const STEP_COUNT = 3;

function HowItWorks() {
  const { t } = useI18n();
  return (
    <ol className="grid gap-6 md:grid-cols-3">
      {t.welcome.how.map(({ title, text }, index) => (
        <li key={title} className="card grid content-start gap-3 p-6">
          <Khatam className="size-11 text-brand"><span className="font-semibold text-on-brand">{index + 1}</span></Khatam>
          <h3 className="text-h3">{title}</h3>
          <p className="text-muted">{text}</p>
        </li>
      ))}
    </ol>
  );
}

function ContactForm({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const user = useUser();
  const update = useUpdateProfile();
  const errorText = useErrorText();
  const fieldError = useFieldErrors(update.error);
  return (
    <form
      noValidate
      className="card grid max-w-xl gap-5 p-6"
      onSubmit={(event) => {
        const { phone, city } = readForm(event, "phone", "city");
        update.mutate({ phone: phone || null, city: city || null, isOnboarded: true }, { onSuccess: onDone });
      }}
    >
      {update.error && <Alert tone="danger">{errorText(update.error)}</Alert>}
      <Input label={t.requests.phone} name="phone" type="tel" dir="ltr" autoComplete="tel" optional hint={t.requests.phoneHint} defaultValue={user.phone ?? ""} error={fieldError("phone")} />
      <Input label={t.requests.city} name="city" autoComplete="address-level2" optional defaultValue={user.city ?? ""} error={fieldError("city")} />
      <Button type="submit" className="justify-self-start" pendingText={update.isPending && t.common.saving}>{t.welcome.finish}</Button>
    </form>
  );
}

export default function WelcomePage() {
  const { t } = useI18n();
  const user = useUser();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [step, setStep] = useState(1);
  const update = useUpdateProfile();
  const title = t.welcome.title(user.fullName.split(" ")[0]);
  useTitle(title);

  const leave = () => void navigate(safeReturnPath(params.get("next")) ?? "/dashboard", { viewTransition: true });
  // Skipping must work even if saving that fact does not.
  const skip = () => update.mutate({ isOnboarded: true }, { onSettled: leave });
  const heading = [t.welcome.whatTitle, t.welcome.howTitle, t.welcome.aboutTitle][step - 1];
  const lead = [t.welcome.whatLead, undefined, t.welcome.aboutLead][step - 1];

  return (
    <div className="shell page">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-2">
          <h1 className="text-h1">{title}</h1>
          <p role="status" className="flex items-center gap-2 text-small font-semibold text-muted">
            {Array.from({ length: STEP_COUNT }, (_, index) => <Khatam key={index} filled={index < step} className={`size-5 ${index < step ? "text-brand" : "text-line-strong"}`} />)}
            {t.welcome.stepOf(step, STEP_COUNT)}
          </p>
        </div>
        <Button variant="quiet" onClick={skip}>{t.welcome.skip}</Button>
      </div>
      <section className="grid gap-6">
        <div className="grid max-w-2xl gap-2"><h2 className="text-h2">{heading}</h2>{lead && <p className="text-lead text-muted">{lead}</p>}</div>
        {step === 1 && <TopicGrid />}
        {step === 2 && <HowItWorks />}
        {step === 3 && <ContactForm onDone={leave} />}
      </section>
      <div className="flex gap-3">
        {step > 1 && <Button variant="secondary" onClick={() => setStep(step - 1)}>{t.common.back}</Button>}
        {step < STEP_COUNT && <Button onClick={() => setStep(step + 1)}>{t.welcome.continue}</Button>}
      </div>
    </div>
  );
}

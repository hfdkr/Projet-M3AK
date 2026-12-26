import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/i18n/i18n";

const FIELDS = ["name", "blood", "allergies", "medicines", "contact"] as const;
type Field = (typeof FIELDS)[number];
const EMPTY: Record<Field, string> = { name: "", blood: "", allergies: "", medicines: "", contact: "" };

/** Health details are written here, printed, and forgotten: they never leave the page. */
export function EmergencyCard() {
  const { t } = useI18n();
  const c = t.emergency.card;
  const [values, setValues] = useState(EMPTY);
  const isEmpty = Object.values(values).every((value) => !value.trim());
  return (
    <section className="grid gap-5">
      <div className="max-w-2xl print:hidden"><h2>{c.title}</h2><p className="mt-1 text-muted">{c.text}</p></div>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <div className="grid gap-4 sm:grid-cols-2 print:hidden">
          {FIELDS.map((field) => (
            <Input key={field} label={c.fields[field]} name={`card-${field}`} autoComplete="off" maxLength={90} value={values[field]} onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))} />
          ))}
          <Button disabled={isEmpty} onClick={() => window.print()} className="self-end"><Icon name="print" />{c.print}</Button>
        </div>
        <div className="print-card grid max-w-md gap-4 rounded-card border-2 border-ink bg-surface p-5">
          <p className="flex items-center justify-between gap-4 border-b-2 border-danger pb-3 text-h3 font-semibold text-danger">{c.heading}<Icon name="health" className="size-7" /></p>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            {FIELDS.map((field) => <div key={field} className={field === "contact" || field === "name" ? "col-span-2" : ""}><dt className="text-caption text-muted">{c.fields[field]}</dt><dd className="min-h-6 border-b border-line font-semibold break-words"><bdi>{values[field]}</bdi></dd></div>)}
          </dl>
          <p className="text-small font-semibold">{t.emergency.police} 19, {t.emergency.ambulance} 15, {t.emergency.gendarmerie} 177</p>
        </div>
      </div>
    </section>
  );
}

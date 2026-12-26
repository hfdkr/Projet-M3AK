import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { useI18n } from "@/i18n/i18n";
import { useErrorText, useFieldErrors } from "@/lib/errors";
import type { AdminService } from "@/types/api";
import { LocalizedFields, readLocalized, readLocalizedList, readOptionalLocalized } from "./LocalizedFields";
import { ProvenanceFields, readProvenance } from "./ProvenanceFields";
import { adminCategoriesQuery, useAdminKey } from "./queries";
import { useSaveItem } from "./useSaveItem";

const readContact = (data: FormData) => {
  const phone = String(data.get("contactPhone")).trim();
  const email = String(data.get("contactEmail")).trim();
  return phone || email ? { ...(phone && { phone }), ...(email && { email }) } : null;
};

const toBody = (data: FormData) => ({
  slug: String(data.get("slug")).trim(),
  categoryId: String(data.get("categoryId")),
  name: readLocalized(data, "name"),
  summary: readLocalized(data, "summary"),
  requirements: readLocalizedList(data, "requirements"),
  steps: readLocalizedList(data, "steps"),
  audience: readOptionalLocalized(data, "audience"),
  eligibility: readLocalizedList(data, "eligibility"),
  fees: readOptionalLocalized(data, "fees"),
  contact: readContact(data),
  ...readProvenance(data),
  officialUrl: String(data.get("officialUrl")).trim() || null,
  sortOrder: Number(data.get("sortOrder")),
  isRequestable: data.has("isRequestable"),
  isActive: data.has("isActive"),
});

export function ServiceForm({ service, onClose }: { service?: AdminService; onClose: () => void }) {
  const { t, pick } = useI18n();
  const errorText = useErrorText();
  const { data: categories } = useQuery(adminCategoriesQuery(useAdminKey()));
  const save = useSaveItem("/admin/services", service?.id, onClose);
  const fieldError = useFieldErrors(save.error);
  if (!categories) return null;
  return (
    <form className="card grid gap-6 p-6" onSubmit={(event) => { event.preventDefault(); save.mutate(toBody(new FormData(event.currentTarget))); }}>
      <h2 className="text-h2">{service ? t.admin.editService : t.admin.newService}</h2>
      {save.error && <Alert tone="danger">{errorText(save.error)}</Alert>}
      <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_7rem]">
        <Input label={t.admin.slug} name="slug" dir="ltr" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} defaultValue={service?.slug} error={fieldError("slug")} />
        <Select label={t.admin.topic} name="categoryId" defaultValue={service?.categoryId}>{categories.map(({ id, name }) => <option key={id} value={id}>{pick(name)}</option>)}</Select>
        <Input label={t.admin.order} name="sortOrder" type="number" min={0} max={10000} defaultValue={service?.sortOrder ?? 0} />
      </div>
      <LocalizedFields name="name" label={t.admin.name} value={service?.name} error={fieldError("name")} />
      <LocalizedFields name="summary" label={t.admin.summary} value={service?.summary} error={fieldError("summary")} />
      <LocalizedFields name="requirements" label={t.admin.requirements} value={service?.requirements} error={fieldError("requirements")} isList />
      <LocalizedFields name="steps" label={t.admin.steps} value={service?.steps} error={fieldError("steps")} isList />
      <LocalizedFields name="audience" label={t.services.audience} value={service?.audience ?? undefined} error={fieldError("audience")} isOptional />
      <LocalizedFields name="eligibility" label={t.admin.eligibility} value={service?.eligibility} error={fieldError("eligibility")} isList />
      <LocalizedFields name="fees" label={t.services.fees} value={service?.fees ?? undefined} error={fieldError("fees")} isOptional />
      <div className="grid gap-4 md:grid-cols-2">
        <Input label={`${t.services.contact}: ${t.requests.phone}`} name="contactPhone" type="tel" dir="ltr" optional maxLength={25} defaultValue={service?.contact?.phone ?? ""} error={fieldError("contact")} />
        <Input label={`${t.services.contact}: ${t.auth.email}`} name="contactEmail" type="email" dir="ltr" optional defaultValue={service?.contact?.email ?? ""} error={fieldError("contact")} />
      </div>
      <ProvenanceFields value={service} fieldError={fieldError} />
      <Input label={t.admin.officialUrl} name="officialUrl" type="url" dir="ltr" optional maxLength={300} placeholder="https://" defaultValue={service?.officialUrl ?? ""} error={fieldError("officialUrl")} />
      <div className="flex flex-wrap gap-x-8">
        <Checkbox label={t.admin.requestable} name="isRequestable" defaultChecked={service?.isRequestable ?? true} />
        <Checkbox label={t.admin.activeHint} name="isActive" defaultChecked={service?.isActive ?? true} />
      </div>
      <div className="flex gap-3">
        <Button type="submit" pendingText={save.isPending && t.common.saving}>{t.common.save}</Button>
        <Button variant="secondary" onClick={onClose}>{t.common.cancel}</Button>
      </div>
    </form>
  );
}

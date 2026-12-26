import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { useI18n } from "@/i18n/i18n";
import { useErrorText, useFieldErrors } from "@/lib/errors";
import type { AdminCategory } from "@/types/api";
import { LocalizedFields, readLocalized } from "./LocalizedFields";
import { useSaveItem } from "./useSaveItem";

const ICONS = ["registry", "identity", "housing", "education", "employment", "health", "taxes", "transport", "support", "bills", "business", "justice", "family", "administration", "youth", "skills", "culture"];

export function CategoryForm({ category, onClose }: { category?: AdminCategory; onClose: () => void }) {
  const { t } = useI18n();
  const errorText = useErrorText();
  const save = useSaveItem("/admin/categories", category?.id, onClose);
  const fieldError = useFieldErrors(save.error);
  return (
    <form
      className="card grid gap-6 p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        save.mutate({
          slug: String(data.get("slug")).trim(),
          icon: String(data.get("icon")),
          name: readLocalized(data, "name"),
          description: readLocalized(data, "description"),
          sortOrder: Number(data.get("sortOrder")),
          isActive: data.has("isActive"),
        });
      }}
    >
      <h2 className="text-h2">{category ? t.admin.editCategory : t.admin.newCategory}</h2>
      {save.error && <Alert tone="danger">{errorText(save.error)}</Alert>}
      <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_7rem]">
        <Input label={t.admin.slug} name="slug" dir="ltr" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={60} defaultValue={category?.slug} error={fieldError("slug")} />
        <Select label={t.admin.icon} name="icon" defaultValue={category?.icon}>{ICONS.map((icon) => <option key={icon}>{icon}</option>)}</Select>
        <Input label={t.admin.order} name="sortOrder" type="number" min={0} max={10000} defaultValue={category?.sortOrder ?? 0} />
      </div>
      <LocalizedFields name="name" label={t.admin.name} value={category?.name} error={fieldError("name")} />
      <LocalizedFields name="description" label={t.admin.description} value={category?.description} error={fieldError("description")} />
      <Checkbox label={t.admin.activeHint} name="isActive" defaultChecked={category?.isActive ?? true} />
      <div className="flex gap-3">
        <Button type="submit" pendingText={save.isPending && t.common.saving}>{t.common.save}</Button>
        <Button variant="secondary" onClick={onClose}>{t.common.cancel}</Button>
      </div>
    </form>
  );
}

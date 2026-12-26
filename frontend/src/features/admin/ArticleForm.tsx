import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/Field";
import { useI18n } from "@/i18n/i18n";
import { useErrorText, useFieldErrors } from "@/lib/errors";
import { ARTICLE_KINDS, type AdminArticle } from "@/types/api";
import { LocalizedFields, readLocalized, readLocalizedList } from "./LocalizedFields";
import { ProvenanceFields, readProvenance } from "./ProvenanceFields";
import { useSaveItem } from "./useSaveItem";

const toBody = (data: FormData) => ({
  slug: String(data.get("slug")).trim(),
  kind: String(data.get("kind")),
  title: readLocalized(data, "title"),
  summary: readLocalized(data, "summary"),
  body: readLocalizedList(data, "body"),
  serviceSlugs: String(data.get("serviceSlugs")).split(/[\s,]+/).filter(Boolean),
  ...readProvenance(data),
  sortOrder: Number(data.get("sortOrder")),
  isPublished: data.has("isPublished"),
});

export function ArticleForm({ article, onClose }: { article?: AdminArticle; onClose: () => void }) {
  const { t } = useI18n();
  const errorText = useErrorText();
  const save = useSaveItem("/admin/articles", article?.id, onClose);
  const fieldError = useFieldErrors(save.error);
  return (
    <form className="card grid gap-6 p-4 sm:p-6" onSubmit={(event) => { event.preventDefault(); save.mutate(toBody(new FormData(event.currentTarget))); }}>
      <h2>{article ? t.admin.editArticle : t.admin.newArticle}</h2>
      {save.error && <Alert tone="danger">{errorText(save.error)}</Alert>}
      <div className="grid items-end gap-4 md:grid-cols-[1fr_1fr_7rem]">
        <Input label={t.admin.slug} name="slug" dir="ltr" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} defaultValue={article?.slug} error={fieldError("slug")} />
        <Select label={t.admin.kind} name="kind" defaultValue={article?.kind}>{ARTICLE_KINDS.map((kind) => <option key={kind} value={kind}>{t.guides.kinds[kind].title}</option>)}</Select>
        <Input label={t.admin.order} name="sortOrder" type="number" min={0} max={10000} defaultValue={article?.sortOrder ?? 0} />
      </div>
      <LocalizedFields name="title" label={t.admin.name} value={article?.title} error={fieldError("title")} />
      <LocalizedFields name="summary" label={t.admin.summary} value={article?.summary} error={fieldError("summary")} />
      <LocalizedFields name="body" label={t.admin.body} value={article?.body} error={fieldError("body")} isList />
      <Textarea label={t.admin.linkedServices} hint={t.admin.linkedServicesHint} name="serviceSlugs" dir="ltr" rows={2} optional defaultValue={article?.serviceSlugs.join(", ")} error={fieldError("serviceSlugs")} />
      <ProvenanceFields value={article} fieldError={fieldError} />
      <Checkbox label={t.admin.publishedHint} name="isPublished" defaultChecked={article?.isPublished ?? false} />
      <div className="flex gap-3">
        <Button type="submit" pendingText={save.isPending && t.common.saving}>{t.common.save}</Button>
        <Button variant="secondary" onClick={onClose}>{t.common.cancel}</Button>
      </div>
    </form>
  );
}

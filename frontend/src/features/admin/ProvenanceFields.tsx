import { Input, Select, Textarea } from "@/components/ui/Field";
import { useI18n } from "@/i18n/i18n";
import { TRUST_LEVELS, type Provenance, type TrustLevel } from "@/types/api";

const SEPARATOR = "|";

/** One source per line: "Title | https://address". A line without a title uses its address as title. */
export function readProvenance(data: FormData) {
  const sources = String(data.get("sources")).split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
    const at = line.lastIndexOf(SEPARATOR);
    const url = line.slice(at + 1).trim();
    return { title: line.slice(0, Math.max(0, at)).trim() || url, url };
  });
  return { trust: String(data.get("trust")) as TrustLevel, sources, verifiedAt: String(data.get("verifiedAt")) || null };
}

export function ProvenanceFields({ value, fieldError }: { value?: Provenance; fieldError: (name: string) => string | undefined }) {
  const { t } = useI18n();
  return (
    <fieldset className="border-t border-line pt-5">
      <legend className="float-start mb-4 w-full text-h3 font-semibold">{t.trust.title}</legend>
      <div className="clear-both grid items-start gap-4 sm:grid-cols-2">
        <Select label={t.trust.title} name="trust" defaultValue={value?.trust ?? "PENDING"}>{TRUST_LEVELS.map((level) => <option key={level} value={level}>{t.trust.label[level]}</option>)}</Select>
        <Input label={t.admin.verifiedAt} name="verifiedAt" type="date" optional defaultValue={value?.verifiedAt?.slice(0, 10) ?? ""} error={fieldError("verifiedAt")} />
        <div className="sm:col-span-2">
          <Textarea label={t.admin.sources} hint={t.admin.sourcesHint} name="sources" dir="ltr" rows={3} optional defaultValue={value?.sources.map(({ title, url }) => `${title} ${SEPARATOR} ${url}`).join("\n")} error={fieldError("sources")} />
        </div>
      </div>
    </fieldset>
  );
}

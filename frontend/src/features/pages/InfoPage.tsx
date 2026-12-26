import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Khatam } from "@/components/ui/Khatam";
import { useI18n } from "@/i18n/i18n";
import { usePath } from "@/lib/navigation";
import { CONTENT, type PageName } from "./content";

const PAGES: Record<string, PageName> = { "/about": "about", "/how-it-works": "howItWorks", "/privacy": "privacy", "/terms": "terms", "/data": "data" };

/** Pages that are only read: a title in the margin, the text beside it. */
export default function InfoPage() {
  const { t, lang } = useI18n();
  const name = PAGES[usePath().pathname.replace(/\/$/, "")] ?? "about";
  const { title, lead, sections } = CONTENT[lang][name];
  const isSequence = name === "howItWorks";
  return (
    <div className="shell page">
      <PageHeader title={title} lead={lead} />
      <div>
        {sections.map(({ title: heading, text }, index) => (
          <section key={heading} className="grid gap-x-12 gap-y-3 border-t border-line py-7 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <h2 className="flex items-center gap-4 self-start">{isSequence && <Khatam className="size-11 text-brand"><span className="font-sans text-body font-semibold text-on-brand">{index + 1}</span></Khatam>}{heading}</h2>
            <div className="grid max-w-prose gap-4">{text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          </section>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <ButtonLink to="/services">{t.requests.explore}</ButtonLink>
        <ButtonLink to="/contact" variant="secondary">{t.nav.contact}</ButtonLink>
      </div>
    </div>
  );
}

import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";
import { EmergencyCard } from "./EmergencyCard";

export default function EmergencyPage() {
  const { t } = useI18n();
  const e = t.emergency;
  const numbers = [
    { number: "19", name: e.police, text: e.policeText },
    { number: "15", name: e.ambulance, text: e.ambulanceText },
    { number: "177", name: e.gendarmerie, text: e.gendarmerieText },
  ];
  const places = [["hospital", e.hospital], ["pharmacy", e.pharmacy], ["police", e.station]];
  return (
    <div className="shell page gap-12">
      <PageHeader title={e.title} lead={e.lead} />
      <ul className="on-dark grid gap-4 md:grid-cols-3 print:hidden">
        {numbers.map(({ number, name, text }) => (
          <li key={number}>
            <a href={`tel:${number}`} className="grid gap-1 rounded-card bg-[#b3261e] p-6 text-white transition hover:bg-[#8f1d17] active:scale-[0.99]">
              <span className="flex items-center justify-between"><span className="text-display leading-none font-semibold tabular-nums"><span className="sr-only">{e.callLabel} </span>{number}</span><Icon name="phone" className="size-8" /></span>
              <span className="mt-3 text-h4 font-semibold">{name}</span>
              <span>{text}</span>
            </a>
          </li>
        ))}
      </ul>
      <section className="grid gap-4">
        <div><h2>{e.nearTitle}</h2><p className="text-muted">{e.nearText}</p></div>
        <div className="flex flex-wrap gap-3">
          {places.map(([query, label]) => (
            <ButtonLink key={query} to={`/nearby?kind=${query}`} variant="secondary"><Icon name="pin" />{label}</ButtonLink>
          ))}
        </div>
      </section>
      <section className="grid gap-4">
        <h2>{e.stepsTitle}</h2>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {e.guides.map(({ title, steps }) => (
            <article key={title} className="border-t-2 border-ink pt-4">
              <h3>{title}</h3>
              <ol className="mt-3 grid list-decimal gap-2 ps-5">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
            </article>
          ))}
        </div>
      </section>
      <EmergencyCard />
      <p className="text-small text-muted print:hidden">{e.offline}</p>
    </div>
  );
}

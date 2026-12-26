import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";

/** Google Maps searches around the phone's own position, everywhere in the country. */
const nearbyUrl = (query: string) => `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query })}`;

export default function EmergencyPage() {
  const { t } = useI18n();
  const e = t.emergency;
  const numbers = [
    { number: "19", name: e.police, text: e.policeText },
    { number: "15", name: e.ambulance, text: e.ambulanceText },
    { number: "177", name: e.gendarmerie, text: e.gendarmerieText },
  ];
  const places = [["hôpital", e.hospital], ["pharmacie", e.pharmacy], ["commissariat de police", e.station]];
  return (
    <div className="shell grid gap-10 py-10">
      <PageHeader title={e.title} lead={e.lead} />
      <ul className="grid gap-4 md:grid-cols-3">
        {numbers.map(({ number, name, text }) => (
          <li key={number}>
            <a href={`tel:${number}`} className="grid gap-1 rounded-card bg-[#b3261e] p-6 text-white transition hover:bg-[#8f1d17] active:scale-[0.99]">
              <span className="flex items-center justify-between"><span className="text-[3.5rem] leading-none font-extrabold tabular-nums"><span className="sr-only">{e.callLabel} </span>{number}</span><Icon name="phone" className="size-8" /></span>
              <span className="mt-3 text-h4 font-bold">{name}</span>
              <span>{text}</span>
            </a>
          </li>
        ))}
      </ul>
      <section className="grid gap-4">
        <div><h2 className="text-h2">{e.nearTitle}</h2><p className="text-muted">{e.nearText}</p></div>
        <div className="flex flex-wrap gap-3">
          {places.map(([query, label]) => (
            <a key={query} href={nearbyUrl(query)} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>{label}<Icon name="external" className="size-4" /></a>
          ))}
        </div>
      </section>
      <section className="grid gap-4">
        <h2 className="text-h2">{e.stepsTitle}</h2>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {e.guides.map(({ title, steps }) => (
            <article key={title} className="border-t-2 border-ink pt-4">
              <h3 className="text-h3">{title}</h3>
              <ol className="mt-3 grid list-decimal gap-2 ps-5">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
            </article>
          ))}
        </div>
      </section>
      <p className="text-small text-muted">{e.offline}</p>
    </div>
  );
}

import data from "@/data/morocco.json";
import { useI18n } from "@/i18n/i18n";
import { Link } from "@/lib/navigation";
import { useInView } from "./useInView";

const CELLS = Array.from({ length: 100 }, (_, index) => index);
const { internet, urban } = data.indicators;

/** One hundred tiles, one per person in a hundred. */
function HundredTiles({ value, year, text, color }: { value: number; year: number; text: string; color: string }) {
  const { formatNumber } = useI18n();
  const { ref, wasSeen } = useInView<HTMLDivElement>();
  const count = Math.round(value);
  return (
    <figure className="grid gap-5 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:items-end sm:gap-8">
      <div ref={ref} aria-hidden="true" className="grid max-w-52 grid-cols-10 gap-[3px]">
        {CELLS.map((cell) => (
          <span key={cell} className="aspect-square bg-line"><span className={`block size-full transition-[opacity,scale] duration-300 ${wasSeen && cell < count ? "" : "scale-50 opacity-0"}`} style={{ backgroundColor: color, transitionDelay: `${cell * 8}ms` }} /></span>
        ))}
      </div>
      <figcaption className="grid gap-1"><span className="text-section leading-none font-semibold tabular-nums"><bdi>{formatNumber(value / 100, { style: "percent", maximumFractionDigits: 0 })}</bdi></span><span className="max-w-xs">{text}</span><span className="text-small text-muted">{year}</span></figcaption>
    </figure>
  );
}

export function Figures() {
  const { t, formatDate } = useI18n();
  return (
    <section className="shell grid gap-10">
      <div className="grid gap-3"><h2 className="max-w-[24ch] text-section">{t.landing.figuresTitle}</h2><p className="max-w-2xl text-lead text-muted">{t.landing.figuresLead}</p></div>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <HundredTiles {...internet} text={t.landing.figureInternet} color="var(--cobalt)" />
        <HundredTiles value={100 - urban.value} year={urban.year} text={t.landing.figureRural} color="var(--green)" />
      </div>
      <p className="text-small text-muted">{t.landing.figuresSource} <a href={data.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-link">World Bank</a> ({data.licence}), {formatDate(data.retrievedOn)}. <Link to="/data" className="text-link">{t.nav.data}</Link></p>
    </section>
  );
}

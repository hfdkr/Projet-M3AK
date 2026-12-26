import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { Lattice } from "@/components/shared/Lattice";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, TopicIcon } from "@/components/ui/Icon";
import { useTitle } from "@/components/ui/PageHeader";
import { Skeleton, repeat } from "@/components/ui/Skeleton";
import { useSession } from "@/features/auth/session";
import { categoriesQuery } from "@/features/catalogue/queries";
import { SearchForm } from "@/features/catalogue/SearchForm";
import { useI18n } from "@/i18n/i18n";
import { RequestStory } from "./RequestStory";

function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative">
      {/* Clipped here and not on the section: an overflow there would stop the card from sticking. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[calc(100svh-6rem)] overflow-hidden border-b border-line bg-surface">
        <Lattice className="absolute inset-y-0 end-0 h-full w-full text-brand/14 [mask-image:linear-gradient(to_left,black,transparent_62%)] rtl:[mask-image:linear-gradient(to_right,black,transparent_62%)]" />
      </div>
      <div className="relative">
        <RequestStory>
          <div className="grid gap-7">
            <h1 className="max-w-[13ch] text-display font-extrabold">{t.landing.title}</h1>
            <p className="max-w-xl text-lead text-muted">{t.landing.lead}</p>
            <div className="max-w-2xl"><SearchForm label={t.landing.searchLabel} /></div>
          </div>
        </RequestStory>
      </div>
    </section>
  );
}

/** An index, not a wall of cards: large names to read down, one line each. */
function Topics() {
  const { t, pick } = useI18n();
  const { data } = useQuery(categoriesQuery());
  return (
    <section className="shell grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
      <h2 className="text-h1 lg:sticky lg:top-28 lg:self-start">{t.landing.categoriesTitle}</h2>
      <ul className="border-t border-line">
        {data
          ? data.map(({ id, slug, icon, name, description }) => (
              <li key={id} className="border-b border-line">
                <Link to={`/services?category=${slug}`} viewTransition className="group flex min-h-24 items-center gap-5 py-4">
                  <TopicIcon name={icon} className="size-7 text-brand" />
                  <span className="grid flex-1 gap-0.5"><span className="text-h2 font-bold group-hover:text-brand">{pick(name)}</span><span className="text-muted">{pick(description)}</span></span>
                  <Icon name="arrow" className="flip-rtl size-6 text-muted group-hover:text-brand" />
                </Link>
              </li>
            ))
          : repeat(8, (index) => (
              <li key={index} className="flex min-h-24 items-center gap-5 border-b border-line py-4"><Skeleton className="size-7" /><span className="grid flex-1 gap-2"><Skeleton className="h-8 w-56" /><Skeleton className="h-5 w-72 max-w-full" /></span></li>
            ))}
      </ul>
    </section>
  );
}

const GREETINGS = [
  { lang: "ar", dir: "rtl", text: "أحتاج إلى رسم الولادة" },
  { lang: "fr", dir: "ltr", text: "J'ai besoin d'un acte de naissance" },
  { lang: "en", dir: "ltr", text: "I need a birth certificate" },
] as const;

function Languages() {
  const { t } = useI18n();
  return (
    <section className="bg-[#063d2a] py-16 text-white md:py-20">
      <div className="shell grid gap-10">
        <div className="grid max-w-xl gap-3"><h2 className="text-h1">{t.landing.languagesTitle}</h2><p className="text-lead text-white/80">{t.landing.languagesLead}</p></div>
        <ul className="grid gap-5">
          {GREETINGS.map(({ lang, dir, text }) => (
            <li key={lang}>
              <p lang={lang} dir={dir} className="text-start text-[clamp(1.75rem,1rem+3vw,3.25rem)] leading-tight font-bold">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function EmergencyStrip() {
  const { t } = useI18n();
  return (
    <section className="shell">
      <div className="grid items-center gap-6 rounded-card bg-danger-soft p-6 sm:p-10 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid gap-2">
          <h2 className="text-h2">{t.landing.emergencyTitle}</h2>
          <Link to="/emergency" viewTransition className="inline-flex min-h-11 w-fit items-center gap-2 font-semibold text-danger underline underline-offset-4">{t.landing.emergencyLink}</Link>
        </div>
        <ul className="flex gap-6 sm:gap-10">
          {[["19", t.emergency.police], ["15", t.emergency.ambulance], ["177", t.emergency.gendarmerie]].map(([number, name]) => (
            <li key={number}>
              <a href={`tel:${number}`} className="grid text-danger">
                <span className="text-h1 font-extrabold tabular-nums">{number}</span><span className="max-w-32 text-small font-semibold text-ink">{name}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Closing() {
  const { t } = useI18n();
  const { user } = useSession();
  return (
    <section className="shell">
      <div className="grid max-w-2xl gap-4">
        <h2 className="text-h1">{t.landing.ctaTitle}</h2>
        <p className="text-lead text-muted">{t.landing.ctaText}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          {user ? <ButtonLink to="/dashboard">{t.nav.home}</ButtonLink> : <ButtonLink to="/signup">{t.nav.signup}</ButtonLink>}
          <ButtonLink to="/services" variant="secondary">{t.landing.ctaBrowse}</ButtonLink>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const { t } = useI18n();
  useTitle(t.brand);
  return (
    <div className="grid gap-24 pb-24 md:gap-32">
      <Hero />
      <Topics />
      <Languages />
      <EmergencyStrip />
      <Closing />
    </div>
  );
}

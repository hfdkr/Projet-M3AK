import { useQuery } from "@tanstack/react-query";
import { TrustBadge } from "@/components/shared/TrustBadge";
import { TopicTile } from "@/components/shared/TopicTile";
import { ButtonLink } from "@/components/ui/Button";
import { useTitle } from "@/components/ui/PageHeader";
import { Skeleton, repeat } from "@/components/ui/Skeleton";
import { useSession } from "@/features/auth/session";
import { allServicesQuery, categoriesQuery, popularQuery } from "@/features/catalogue/queries";
import { SearchForm } from "@/features/catalogue/SearchForm";
import { articlesQuery } from "@/features/guides/queries";
import { useI18n } from "@/i18n/i18n";
import { Link } from "@/lib/navigation";
import { Figures } from "./Figures";
import { HeroMosaic } from "./HeroMosaic";
import { LifeMoments } from "./LifeMoments";
import { RequestStory } from "./RequestStory";

const MIN_POPULAR = 4;
/** Shown until M3ak has counted enough visits of its own. Labelled "examples", not "popular". */
const EXAMPLES = ["passport", "birth-certificate", "driving-licence", "criminal-record", "housing-aid"];

function Shortcuts() {
  const { t, pick } = useI18n();
  const { data: popular } = useQuery(popularQuery());
  const { data: all } = useQuery(allServicesQuery());
  const isCounted = (popular?.length ?? 0) >= MIN_POPULAR;
  const services = isCounted ? popular!.slice(0, 5) : EXAMPLES.flatMap((slug) => all?.items.find((service) => service.slug === slug) ?? []);
  return (
    <div className="min-h-22">
      {services.length > 0 && (
        <>
          <p className="text-small font-medium">{isCounted ? t.landing.popular : t.landing.examples}</p>
          <ul className="mt-1 flex flex-wrap gap-x-5">{services.map(({ slug, name }) => <li key={slug}><Link to={`/services/${slug}`} viewTransition className="inline-flex min-h-11 items-center font-medium underline decoration-1 underline-offset-4 hover:decoration-2">{pick(name)}</Link></li>)}</ul>
        </>
      )}
    </div>
  );
}

function Hero() {
  const { t } = useI18n();
  return (
    <section className="bg-hero text-hero-ink">
      <div className="shell grid grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-8 py-10 sm:py-14 lg:min-h-[min(46rem,calc(100svh-6.5rem))] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:py-8">
        <div className="grid gap-6 lg:gap-7">
          <h1 className="max-w-[14ch] text-display font-bold">{t.landing.title}</h1>
          <p className="max-w-xl text-lead">{t.landing.lead}</p>
          <div className="max-w-2xl"><SearchForm label={t.landing.searchLabel} isLarge /></div>
          <Shortcuts />
        </div>
        <HeroMosaic />
      </div>
    </section>
  );
}

function Topics() {
  const { t, pick } = useI18n();
  const { data } = useQuery(categoriesQuery());
  const total = data?.reduce((sum, { serviceCount }) => sum + serviceCount, 0) ?? 0;
  return (
    <section className="shell grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="max-w-[20ch] text-section">{t.landing.categoriesTitle}</h2>
        {total > 0 && <Link to="/services" viewTransition className="text-link inline-flex min-h-11 items-center">{t.landing.seeServices(total)}</Link>}
      </div>
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-3 lg:grid-cols-4">
        {data
          ? data.map(({ id, slug, icon, name, serviceCount }) => (
              <li key={id} className="bg-surface">
                <Link to={`/services?category=${slug}`} viewTransition className="group flex h-full min-h-36 flex-col justify-between gap-4 p-4 transition-colors hover:bg-brand-soft sm:min-h-44 sm:p-6">
                  <TopicTile slug={slug} icon={icon} size="lg" className="max-sm:size-14 transition-transform duration-500 ease-out-soft group-hover:rotate-45 [&>span]:transition-transform [&>span]:duration-500 group-hover:[&>span]:-rotate-45" />
                  <span><h3 className="text-h4 hyphens-auto">{pick(name)}</h3><span className="text-small text-muted">{t.services.count(serviceCount)}</span></span>
                </Link>
              </li>
            ))
          : repeat(16, (index) => <li key={index} className="grid min-h-36 content-between bg-surface p-4 sm:min-h-44 sm:p-6"><Skeleton className="size-14" /><Skeleton className="h-5 w-24" /></li>)}
      </ul>
    </section>
  );
}

function EmergencyStrip() {
  const { t } = useI18n();
  return (
    <section className="on-dark bg-[#9c1f18] text-white">
      <div className="shell grid items-center gap-6 py-10 md:grid-cols-[minmax(0,1fr)_auto] md:py-14">
        <div className="grid gap-2">
          <h2 className="text-section">{t.landing.emergencyTitle}</h2>
          <Link to="/emergency" viewTransition className="inline-flex min-h-11 w-fit items-center font-semibold underline underline-offset-4">{t.landing.emergencyLink}</Link>
        </div>
        <ul className="grid grid-cols-3 gap-4 sm:gap-10">
          {[["19", t.emergency.police], ["15", t.emergency.ambulance], ["177", t.emergency.gendarmerie]].map(([number, name]) => (
            <li key={number}><a href={`tel:${number}`} className="grid min-h-20 content-start"><span className="text-h1 font-semibold tabular-nums">{number}</span><span className="text-small">{name}</span></a></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function News() {
  const { t, pick, formatDate } = useI18n();
  const { data } = useQuery(articlesQuery());
  const items = data?.filter(({ kind }) => kind !== "GUIDE").toSorted((a, b) => Number(b.trust === "VERIFIED") - Number(a.trust === "VERIFIED")).slice(0, 4) ?? [];
  if (items.length === 0) return null;
  return (
    <section className="shell grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="grid content-start gap-3"><h2 className="text-section">{t.landing.newsTitle}</h2><p className="text-lead text-muted">{t.landing.newsLead}</p><Link to="/guides" viewTransition className="text-link inline-flex min-h-11 w-fit items-center">{t.common.seeAll}</Link></div>
      <ul className="grid gap-x-10 border-t-2 border-ink sm:grid-cols-2">
        {items.map(({ id, slug, title, summary, trust, verifiedAt }) => (
          <li key={id} className="border-b border-line">
            <Link to={`/guides/${slug}`} viewTransition className="group grid h-full content-start gap-1.5 py-5">
              <h3 className="group-hover:text-brand group-hover:underline group-hover:underline-offset-4">{pick(title)}</h3>
              <span className="text-muted">{pick(summary)}</span>
              <span className="flex flex-wrap items-center gap-x-3"><TrustBadge trust={trust} />{verifiedAt && <span className="text-small text-muted">{formatDate(verifiedAt)}</span>}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Closing() {
  const { t } = useI18n();
  const { user } = useSession();
  return (
    <section className="shell">
      <div className="grid max-w-2xl gap-4">
        <h2 className="text-section">{t.landing.ctaTitle}</h2>
        <p className="text-lead text-muted">{t.landing.ctaText}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          {user ? <ButtonLink to="/dashboard">{t.nav.dashboard}</ButtonLink> : <ButtonLink to="/signup">{t.nav.signup}</ButtonLink>}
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
    <div className="grid grid-cols-[minmax(0,1fr)] gap-16 pb-20 md:gap-24 md:pb-28">
      <Hero />
      <LifeMoments />
      <Topics />
      <RequestStory />
      <Figures />
      <EmergencyStrip />
      <News />
      <Closing />
    </div>
  );
}

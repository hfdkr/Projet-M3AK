import { useQuery } from "@tanstack/react-query";
import { lazy, Suspense, useState } from "react";
import { useSearchParams } from "react-router";
import { Button, buttonClass } from "@/components/ui/Button";
import { Alert, EmptyState } from "@/components/ui/Feedback";
import { Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import { blur, CITIES, findPlaces, KIND_NAMES, MAX_PLACES, type Kind, type Place, type Position } from "./places";

const PlacesMap = lazy(() => import("./PlacesMap"));
const MAP_BOX = "h-[45svh] min-h-72 w-full rounded-card lg:h-[calc(100svh-8rem)] lg:max-h-[48rem]";
const KM = 1000;

function PlaceItem({ place, isSelected, onSelect }: { place: Place; isSelected: boolean; onSelect: () => void }) {
  const { t, formatNumber } = useI18n();
  const { name, phone, hours, address, distance, lat, lon } = place;
  const far = distance < KM ? `${formatNumber(Math.round(distance / 10) * 10)} m` : `${formatNumber(distance / KM, { maximumFractionDigits: 1 })} km`;
  return (
    <li className={`grid gap-1 border-s-4 py-3 ps-4 ${isSelected ? "border-honey" : "border-transparent"}`}>
      <button type="button" aria-pressed={isSelected} onClick={onSelect} className="flex min-h-11 items-center justify-between gap-4 text-start font-semibold hover:text-brand"><bdi>{name ?? t.nearby.unnamed}</bdi><bdi className="shrink-0 text-small font-medium text-muted">{far}</bdi></button>
      {(address || hours) && <p className="text-small text-muted">{address && <bdi className="block">{address}</bdi>}{hours && <bdi className="block">{t.nearby.hours}: {hours}</bdi>}</p>}
      <div className="flex flex-wrap gap-x-5">
        <a href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-11 items-center gap-1.5">{t.nearby.directions}<Icon name="external" className="size-3.5" /><span className="sr-only">({t.common.opensNewTab})</span></a>
        {phone && <a href={`tel:${phone.split(/[;,]/)[0].replace(/[^\d+]/g, "")}`} className="text-link inline-flex min-h-11 items-center gap-1.5"><Icon name="phone" className="size-4" /><bdi>{phone.split(/[;,]/)[0]}</bdi></a>}
      </div>
    </li>
  );
}

export default function NearbyPage() {
  const { t, lang, pick } = useI18n();
  const [params, setParams] = useSearchParams();
  const kind: Kind = KIND_NAMES.find((name) => name === params.get("kind")) ?? "pharmacy";
  const city = CITIES.find(({ id }) => id === params.get("city"));
  // The position of a person stays in this component: never in the address, never on our server.
  const [here, setHere] = useState<Position | null>(null);
  const [locating, setLocating] = useState<"idle" | "busy" | "refused">("idle");
  const [selectedId, setSelected] = useState<string | null>(null);
  const origin = city ?? here;

  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ["places", kind, origin?.lat, origin?.lon, lang],
    queryFn: ({ signal }) => findPlaces(kind, origin!, lang, signal),
    enabled: Boolean(origin), staleTime: 10 * 60_000, gcTime: 10 * 60_000, retry: 1,
  });

  const choose = (change: Record<string, string>) => {
    setSelected(null);
    const next = { kind, ...(city && { city: city.id }), ...change };
    setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)), { replace: true, preventScrollReset: true });
  };
  const locate = () => {
    if (!("geolocation" in navigator)) return setLocating("refused");
    setLocating("busy");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setHere(blur({ lat: coords.latitude, lon: coords.longitude })); setLocating("idle"); choose({ city: "" }); },
      () => setLocating("refused"),
      { timeout: 12_000, maximumAge: 5 * 60_000 },
    );
  };

  return (
    <div className="shell page">
      <PageHeader title={t.nearby.title} lead={t.nearby.lead} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-10">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <Select label={t.nearby.what} name="kind" value={kind} onChange={(event) => choose({ kind: event.target.value })}>{KIND_NAMES.map((name) => <option key={name} value={name}>{t.nearby.kinds[name]}</option>)}</Select>
          <Select label={t.nearby.where} name="city" value={city?.id ?? ""} onChange={(event) => choose({ city: event.target.value })}>
            <option value="">{here ? t.nearby.myPosition : t.nearby.chooseCity}</option>
            {CITIES.map(({ id, name }) => <option key={id} value={id}>{pick(name)}</option>)}
          </Select>
          <div>
            <Button variant="secondary" pendingText={locating === "busy" && t.nearby.locating} onClick={locate}><Icon name="locate" />{t.nearby.useMine}</Button>
            <p className="mt-2 text-small text-muted">{t.nearby.privacy}</p>
          </div>
          {locating === "refused" && <Alert tone="warning">{t.nearby.refused}</Alert>}
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {origin && data && data.length > 0
            ? <Suspense fallback={<Skeleton className={MAP_BOX} />}><PlacesMap places={data} origin={origin} selectedId={selectedId} onSelect={setSelected} /></Suspense>
            : origin && isFetching ? <Skeleton className={MAP_BOX} />
            : !origin && <div className={`${MAP_BOX} grid place-items-center bg-sunken p-8 text-center max-lg:hidden`}><p className="max-w-xs text-lead text-muted">{t.nearby.start}</p></div>}
        </div>
        <section aria-label={t.nearby.results} className="grid grid-cols-[minmax(0,1fr)] gap-3">
          {origin && !data && isFetching && <LoadingRegion className="grid gap-5">{repeat(5, (index) => <span key={index} className="grid gap-2"><Skeleton className="h-6 w-56 max-w-full" /><Skeleton className="h-4 w-32" /></span>)}</LoadingRegion>}
          {!isFetching && error && <Alert tone="danger" title={t.nearby.failedTitle}>{t.nearby.failed}<a href={`https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: t.nearby.kinds[kind] })}`} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary", "mt-3 me-3")}>Google Maps</a><Button variant="secondary" className="mt-3" onClick={() => void refetch()}>{t.common.retry}</Button></Alert>}
          {data?.length === 0 && <EmptyState icon="pin" title={t.nearby.none} text={t.nearby.noneText} />}
          {data && data.length > 0 && (
            <>
              <h2>{t.nearby.kinds[kind]}</h2>
              <p role="status" className="text-small text-muted">{t.nearby.count(data.length, data.length === MAX_PLACES)}</p>
              <ul className="divide-y divide-line border-y border-line">{data.map((place) => <PlaceItem key={place.id} place={place} isSelected={place.id === selectedId} onSelect={() => setSelected(place.id)} />)}</ul>
              <p className="text-small text-muted">{t.nearby.source} <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="text-link">OpenStreetMap (ODbL)</a>.</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

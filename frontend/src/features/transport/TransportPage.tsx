import { useRef, useState } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Alert } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";
import { readForm } from "@/lib/forms";

const MODES = { transit: "r", driving: "d", walking: "w" } as const;
type Mode = keyof typeof MODES;
type Trip = { from: string; to: string; mode: Mode };

const embedUrl = ({ from, to, mode }: Trip, lang: string) =>
  `https://maps.google.com/maps?${new URLSearchParams({ saddr: from, daddr: to, dirflg: MODES[mode], hl: lang, output: "embed" })}`;
const directionsUrl = ({ from, to, mode }: Trip) =>
  `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", origin: from, destination: to, travelmode: mode })}`;

export default function TransportPage() {
  const { t, lang } = useI18n();
  const form = useRef<HTMLFormElement>(null);
  const [trip, setTrip] = useState<Trip | null>(null);

  const [isRefused, setRefused] = useState(false);
  const startFromHere = () => {
    setRefused(false);
    if (!("geolocation" in navigator)) return setRefused(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { (form.current!.elements.namedItem("from") as HTMLInputElement).value = `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`; },
      () => setRefused(true),
      { timeout: 12_000, maximumAge: 5 * 60_000 },
    );
  };
  const swap = () => {
    const { from, to } = form.current!.elements as unknown as Record<"from" | "to", HTMLInputElement>;
    [from.value, to.value] = [to.value, from.value];
  };

  return (
    <div className="shell page">
      <PageHeader title={t.transport.title} lead={t.transport.lead} />
      <div className="grid items-start gap-6 lg:grid-cols-[24rem_minmax(0,1fr)]">
        <form ref={form} className="card grid gap-5 p-6" onSubmit={(event) => setTrip(readForm(event, "from", "to", "mode") as Trip)}>
          <Input label={t.transport.from} name="from" required maxLength={120} placeholder={t.transport.fromPlaceholder} />
          <div className="-mt-3 flex flex-wrap">
            <Button variant="quiet" className="px-2" onClick={startFromHere}><Icon name="locate" />{t.transport.here}</Button>
            <Button variant="quiet" className="px-2" onClick={swap}><Icon name="swap" />{t.transport.swap}</Button>
          </div>
          {isRefused && <Alert tone="warning">{t.transport.hereRefused}</Alert>}
          <Input label={t.transport.to} name="to" required maxLength={120} placeholder={t.transport.toPlaceholder} />
          <fieldset className="grid gap-1">
            <legend className="mb-1.5 font-semibold">{t.transport.mode}</legend>
            {(Object.keys(MODES) as Mode[]).map((mode) => (
              <label key={mode} className="flex min-h-11 items-center gap-3">
                <input type="radio" name="mode" value={mode} defaultChecked={mode === "transit"} className="size-5 accent-brand" />{t.transport[mode]}
              </label>
            ))}
          </fieldset>
          <Button type="submit">{t.transport.show}</Button>
          <p className="text-small text-muted">{t.transport.privacy}</p>
        </form>
        <section className="card grid min-h-96 overflow-hidden" aria-live="polite">
          {trip ? (
            <>
              <iframe title={t.transport.mapTitle} src={embedUrl(trip, lang)} className="h-[28rem] w-full border-0" referrerPolicy="no-referrer-when-downgrade" />
              <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <p className="max-w-md text-small text-muted">{t.transport.coverage}</p>
                <a href={directionsUrl(trip)} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>{t.transport.open}<Icon name="external" className="size-4" /></a>
              </div>
            </>
          ) : (
            <div className="grid place-items-center bg-sunken p-8 text-center text-muted"><span className="grid justify-items-center gap-3"><Icon name="route" className="size-10 text-brand" />{t.transport.lead}</span></div>
          )}
        </section>
      </div>
    </div>
  );
}

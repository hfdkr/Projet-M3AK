import { divIcon, latLngBounds, map as createMap, marker, tileLayer, type Map as LeafletMap, type Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useEffectEvent, useRef } from "react";
import { KHATAM_PATH } from "@/components/ui/Khatam";
import { useI18n } from "@/i18n/i18n";
import type { Place, Position } from "./places";

const pin = (fill: string, size: number) =>
  divIcon({ className: "", iconSize: [size, size], html: `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true"><path d="${KHATAM_PATH}" fill="${fill}" stroke="#fff" stroke-width="3"/></svg>` });

type Props = { places: Place[]; origin: Position; selectedId: string | null; onSelect: (id: string) => void };

/** The list beside the map holds the same places, so the map itself is not needed to use the page. */
export default function PlacesMap({ places, origin, selectedId, onSelect }: Props) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef(new Map<string, Marker>());
  const select = useEffectEvent(onSelect);

  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    // With one finger the page scrolls; two fingers, or the buttons, move the map.
    const created = createMap(box.current!, { scrollWheelZoom: false, dragging: !isTouch, zoomControl: true });
    tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(created);
    map.current = created;
    return () => { created.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const current = map.current!;
    const created = new Map(places.map((place) => [place.id, marker([place.lat, place.lon], { icon: pin("#1d3fbb", 26), title: place.name ?? "", keyboard: false }).on("click", () => select(place.id)).addTo(current)]));
    const here = marker([origin.lat, origin.lon], { icon: pin("#b3261e", 34), interactive: false, keyboard: false }).addTo(current);
    markers.current = created;
    // The nearest ones first: a whole city at once would show nothing useful.
    current.fitBounds(latLngBounds([[origin.lat, origin.lon], ...places.slice(0, 12).map(({ lat, lon }) => [lat, lon] as [number, number])]), { padding: [30, 30], maxZoom: 16 });
    return () => { for (const item of created.values()) item.remove(); here.remove(); };
  }, [places, origin]);

  useEffect(() => {
    const chosen = selectedId ? markers.current.get(selectedId) : undefined;
    if (!chosen) return;
    chosen.setIcon(pin("#f6b71c", 38)).setZIndexOffset(1000);
    map.current?.panTo(chosen.getLatLng());
    return () => void chosen.setIcon(pin("#1d3fbb", 26)).setZIndexOffset(0);
  }, [selectedId, places]);

  return <div ref={box} role="region" aria-label={t.nearby.map} dir="ltr" className="isolate h-[45svh] min-h-72 w-full rounded-card border border-line bg-sunken lg:h-[calc(100svh-8rem)] lg:max-h-[48rem]" />;
}

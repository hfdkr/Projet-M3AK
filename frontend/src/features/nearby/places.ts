/** Places from OpenStreetMap, asked through the public Overpass API. Licence: ODbL. */
import type { Localized } from "@/types/api";

export type Position = { lat: number; lon: number };
export type Place = Position & { id: string; name: string | null; phone: string | null; hours: string | null; address: string | null; distance: number };

export const KINDS = {
  hospital: ['["amenity"="hospital"]'],
  clinic: ['["amenity"~"^(clinic|doctors)$"]'],
  pharmacy: ['["amenity"="pharmacy"]'],
  police: ['["amenity"="police"]'],
  townhall: ['["amenity"="townhall"]', '["office"="government"]'],
  courthouse: ['["amenity"="courthouse"]'],
  post: ['["amenity"="post_office"]'],
  school: ['["amenity"~"^(school|university|college)$"]'],
} as const;
export type Kind = keyof typeof KINDS;
export const KIND_NAMES = Object.keys(KINDS) as Kind[];

type City = Position & { id: string; name: Localized };
const city = (id: string, lat: number, lon: number, en: string, fr: string, ar: string): City => ({ id, lat, lon, name: { en, fr, ar } });
export const CITIES: City[] = [
  city("agadir", 30.4202, -9.5982, "Agadir", "Agadir", "أكادير"),
  city("beni-mellal", 32.3373, -6.3498, "Beni Mellal", "Béni Mellal", "بني ملال"),
  city("casablanca", 33.5899, -7.6039, "Casablanca", "Casablanca", "الدار البيضاء"),
  city("dakhla", 23.6848, -15.958, "Dakhla", "Dakhla", "الداخلة"),
  city("el-jadida", 33.2316, -8.5007, "El Jadida", "El Jadida", "الجديدة"),
  city("errachidia", 31.9314, -4.4247, "Errachidia", "Errachidia", "الرشيدية"),
  city("essaouira", 31.5085, -9.7595, "Essaouira", "Essaouira", "الصويرة"),
  city("fes", 34.0331, -5.0003, "Fez", "Fès", "فاس"),
  city("guelmim", 28.987, -10.0574, "Guelmim", "Guelmim", "كلميم"),
  city("kenitra", 34.261, -6.5802, "Kenitra", "Kénitra", "القنيطرة"),
  city("laayoune", 27.1536, -13.2033, "Laayoune", "Laâyoune", "العيون"),
  city("marrakech", 31.6295, -7.9811, "Marrakesh", "Marrakech", "مراكش"),
  city("meknes", 33.8935, -5.5473, "Meknes", "Meknès", "مكناس"),
  city("nador", 35.1681, -2.9335, "Nador", "Nador", "الناظور"),
  city("ouarzazate", 30.9189, -6.8934, "Ouarzazate", "Ouarzazate", "ورزازات"),
  city("oujda", 34.6814, -1.9086, "Oujda", "Oujda", "وجدة"),
  city("rabat", 34.0209, -6.8416, "Rabat", "Rabat", "الرباط"),
  city("safi", 32.2994, -9.2372, "Safi", "Safi", "آسفي"),
  city("tangier", 35.7595, -5.834, "Tangier", "Tanger", "طنجة"),
  city("tetouan", 35.5785, -5.3684, "Tetouan", "Tétouan", "تطوان"),
];

const OVERPASS = "https://overpass-api.de/api/interpreter";
const RADIUS_M = 8000;
const MAX_ELEMENTS = 200;
export const MAX_PLACES = 40;
const TIMEOUT_MS = 25_000;
const EARTH_M = 6_371_000;

export function distanceBetween(a: Position, b: Position) {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * EARTH_M * Math.asin(Math.sqrt(h));
}

type Element = { type: string; id: number; lat?: number; lon?: number; center?: Position; tags?: Record<string, string> };

export function toPlaces(elements: Element[], origin: Position, lang: string): Place[] {
  return elements
    .flatMap(({ type, id, lat, lon, center, tags = {} }) => {
      const position = lat !== undefined && lon !== undefined ? { lat, lon } : center;
      if (!position) return [];
      return [{
        ...position,
        id: `${type}/${id}`,
        name: tags[`name:${lang}`] ?? tags.name ?? tags["name:fr"] ?? tags["name:ar"] ?? null,
        phone: tags.phone ?? tags["contact:phone"] ?? null,
        hours: tags.opening_hours ?? null,
        address: [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ") || null,
        distance: distanceBetween(origin, position),
      }];
    })
    .toSorted((a, b) => a.distance - b.distance)
    .slice(0, MAX_PLACES);
}

/** About 100 metres of precision: enough to find the nearest pharmacy, less than a home address. */
export const blur = ({ lat, lon }: Position): Position => ({ lat: Number(lat.toFixed(3)), lon: Number(lon.toFixed(3)) });

export async function findPlaces(kind: Kind, origin: Position, lang: string, signal?: AbortSignal) {
  const around = `(around:${RADIUS_M},${origin.lat},${origin.lon})`;
  const query = `[out:json][timeout:20];(${KINDS[kind].map((filter) => `nwr${filter}${around};`).join("")});out center ${MAX_ELEMENTS};`;
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(OVERPASS, { method: "POST", body: new URLSearchParams({ data: query }), signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
  if (!response.ok) throw new Error(`Overpass ${response.status}`);
  const { elements } = (await response.json()) as { elements: Element[] };
  return toPlaces(elements, origin, lang);
}

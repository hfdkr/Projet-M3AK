import { describe, expect, it } from "vitest";
import { blur, distanceBetween, MAX_PLACES, toPlaces } from "@/features/nearby/places";
import { searchWords } from "@/lib/search";
import { langInPath, withLang, withoutLang } from "@/lib/navigation";

const agadir = { lat: 30.4202, lon: -9.5982 };

describe("places", () => {
  it("measures the distance between two cities", () => {
    expect(distanceBetween(agadir, { lat: 31.6295, lon: -7.9811 }) / 1000).toBeCloseTo(204, -1);
  });
  it("blurs a position to about 100 metres", () => {
    expect(blur({ lat: 30.4202345, lon: -9.5982999 })).toEqual({ lat: 30.42, lon: -9.598 });
  });
  it("orders by distance, prefers the reader's language and skips what has no position", () => {
    const places = toPlaces([
      { type: "node", id: 1, lat: 30.5, lon: -9.6, tags: { name: "Loin" } },
      { type: "way", id: 2, center: agadir, tags: { name: "Pharmacie", "name:ar": "صيدلية", phone: "0528000000" } },
      { type: "relation", id: 3 },
    ], agadir, "ar");
    expect(places.map(({ name }) => name)).toEqual(["صيدلية", "Loin"]);
    expect(places[0].distance).toBe(0);
  });
  it("keeps the closest ones only", () => {
    const many = Array.from({ length: 60 }, (_, id) => ({ type: "node", id, lat: 30 + id / 100, lon: -9 }));
    expect(toPlaces(many, { lat: 30, lon: -9 }, "en")).toHaveLength(MAX_PLACES);
  });
});

describe("search words", () => {
  it("ignores accents, small words and the Arabic article", () => {
    expect(searchWords("Carte d'identité")).toEqual(["carte", "identite"]);
    expect(searchWords("البطاقة")).toEqual(["بطاقة"]);
  });
});

describe("language in the address", () => {
  it("is added and removed", () => {
    expect(withLang("ar", "/")).toBe("/ar");
    expect(withLang("fr", "/services")).toBe("/fr/services");
    expect(withoutLang("/fr")).toBe("/");
    expect(withoutLang("/en/services/passport")).toBe("/services/passport");
  });
  it("is not confused by other words", () => {
    for (const path of ["/", "/services", "/toString", "/france"]) expect(langInPath(path)).toBeUndefined();
  });
});

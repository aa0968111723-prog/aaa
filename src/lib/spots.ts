import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import {
  AREAS,
  CATEGORIES,
  detectArea,
  googleCoordUrl,
  googleSearchUrl,
  inAcceptBounds,
  MAP_CENTER,
  nearestArea,
  parseGoogleMapsUrl,
  type Area,
  type Category,
  type PlaceCandidate,
} from "@/lib/geo";
import { matchKnownShops } from "@/lib/known-shops";

export type FoodSpot = {
  id: string;
  name: string;
  area: Area;
  lat: number;
  lng: number;
  address: string | null;
  relativeNote: string | null;
  googleMapsUrl: string | null;
  dish: string | null;
  note: string | null;
  category: Category;
  placeSource: "geocode" | "address" | "google_url" | "map_tap";
  endorseCount: number;
  createdAt: string;
};

type SpotRow = {
  id: string;
  name: string;
  area: string;
  lat: number | string;
  lng: number | string;
  address: string | null;
  relative_note: string | null;
  google_maps_url: string | null;
  dish: string | null;
  note: string | null;
  category: string;
  place_source: string;
  endorse_count: number | string;
  created_at: string | Date;
};

function mapRow(row: SpotRow): FoodSpot {
  return {
    id: row.id,
    name: row.name,
    area: row.area as Area,
    lat: Number(row.lat),
    lng: Number(row.lng),
    address: row.address,
    relativeNote: row.relative_note,
    googleMapsUrl: row.google_maps_url,
    dish: row.dish,
    note: row.note,
    category: row.category as Category,
    placeSource: row.place_source as FoodSpot["placeSource"],
    endorseCount: Number(row.endorse_count ?? 0),
    createdAt: typeof row.created_at === "string" ? row.created_at : row.created_at.toISOString(),
  };
}

export const listSpots = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  const rows = await sql<SpotRow>`
    select id, name, area, lat, lng, address, relative_note, google_maps_url,
           dish, note, category, place_source, endorse_count, created_at
    from food_spots
    order by created_at desc
  `;
  return rows.map(mapRow);
});

const addSchema = z.object({
  name: z.string().trim().min(1).max(80),
  area: z.enum(AREAS),
  lat: z.number().min(25.16).max(25.19),
  lng: z.number().min(121.44).max(121.47),
  address: z.string().trim().max(200).optional(),
  relativeNote: z.string().trim().max(120).optional(),
  googleMapsUrl: z.string().trim().max(800).optional(),
  dish: z.string().trim().max(80).optional(),
  note: z.string().trim().max(200).optional(),
  category: z.enum(CATEGORIES).default("other"),
  placeSource: z.enum(["geocode", "address", "google_url", "map_tap"]),
});

export const addSpot = createServerFn({ method: "POST" })
  .validator(addSchema)
  .handler(async ({ data }) => {
    if (!inAcceptBounds(data.lat, data.lng)) {
      throw new Error("這個位置不在大學城、金雞母或大田寮範圍內。");
    }
    const sql = await getSql();
    const canonicalName = matchKnownShops(data.name)[0]?.name ?? data.name;
    const dup = await sql<SpotRow>`
      select id, name, area, lat, lng, address, relative_note, google_maps_url,
             dish, note, category, place_source, endorse_count, created_at
      from food_spots
      where name = ${canonicalName}
      limit 1
    `;
    if (dup[0]) {
      await sql`
        update food_spots
        set endorse_count = endorse_count + 1
        where id = ${dup[0].id}
      `;
      const rows = await sql<SpotRow>`
        select id, name, area, lat, lng, address, relative_note, google_maps_url,
               dish, note, category, place_source, endorse_count, created_at
        from food_spots where id = ${dup[0].id}
      `;
      return mapRow(rows[0]);
    }
    const id = crypto.randomUUID();
    const mapsUrl = data.googleMapsUrl?.trim() || googleCoordUrl(data.lat, data.lng, canonicalName);
    await sql`
      insert into food_spots (
        id, name, area, lat, lng, address, relative_note, google_maps_url,
        dish, note, category, place_source
      ) values (
        ${id}, ${canonicalName}, ${data.area}, ${data.lat}, ${data.lng},
        ${data.address ?? null}, ${data.relativeNote ?? null}, ${mapsUrl},
        ${data.dish ?? null}, ${data.note ?? null}, ${data.category}, ${data.placeSource}
      )
    `;
    const rows = await sql<SpotRow>`
      select id, name, area, lat, lng, address, relative_note, google_maps_url,
             dish, note, category, place_source, endorse_count, created_at
      from food_spots where id = ${id}
    `;
    return mapRow(rows[0]);
  });

const endorseSchema = z.object({
  id: z.string().uuid(),
  delta: z.union([z.literal(1), z.literal(-1)]),
});

export const endorseSpot = createServerFn({ method: "POST" })
  .validator(endorseSchema)
  .handler(async ({ data }) => {
    const sql = await getSql();
    if (data.delta === 1) {
      await sql`
        update food_spots
        set endorse_count = endorse_count + 1
        where id = ${data.id}
      `;
    } else {
      await sql`
        update food_spots
        set endorse_count = greatest(endorse_count - 1, 0)
        where id = ${data.id}
      `;
    }
    const rows = await sql<SpotRow>`
      select id, name, area, lat, lng, address, relative_note, google_maps_url,
             dish, note, category, place_source, endorse_count, created_at
      from food_spots where id = ${data.id}
    `;
    if (!rows[0]) throw new Error("找不到這家店");
    return mapRow(rows[0]);
  });

const searchSchema = z.object({
  query: z.string().trim().min(2).max(80),
  googleKey: z.string().trim().min(20).max(80).optional(),
});

export const searchPlaces = createServerFn({ method: "POST" })
  .validator(searchSchema)
  .handler(async ({ data }) => {
    const query = data.query;
    const googleUrl = googleSearchUrl(`${query} 淡水 淡江`);
    const candidates = await lookupPlaces(query, data.googleKey);
    return { googleUrl, candidates };
  });

const resolveSchema = z.object({
  url: z.string().trim().min(8).max(800),
});

export const resolveMapsLink = createServerFn({ method: "POST" })
  .validator(resolveSchema)
  .handler(async ({ data }) => {
    const direct = parseGoogleMapsUrl(data.url);
    if (direct) return finishCoords(direct.lat, direct.lng, data.url);
    if (!/^https?:\/\//i.test(data.url)) {
      return { ok: false as const, error: "請貼上完整的 Google 地圖連結。" };
    }
    try {
      const res = await fetch(data.url, {
        method: "GET",
        redirect: "follow",
        headers: { "User-Agent": "TKU-Food-Map/1.0" },
        signal: AbortSignal.timeout(8000),
      });
      const finalUrl = res.url || data.url;
      const parsed = parseGoogleMapsUrl(finalUrl);
      if (parsed) return finishCoords(parsed.lat, parsed.lng, finalUrl);
    } catch {
      /* ignore network errors */
    }
    return {
      ok: false as const,
      error: "讀不到座標。請改用電腦版 Google 地圖網址，或直接在地圖上點相對位置。",
    };
  });

const addressSchema = z.object({
  address: z.string().trim().min(4).max(200),
});

export const geocodeAddress = createServerFn({ method: "POST" })
  .validator(addressSchema)
  .handler(async ({ data }) => {
    const candidates = await lookupPlaces(data.address);
    const inRange = candidates.filter((c) => c.inBounds);
    if (inRange.length === 0) {
      return {
        ok: false as const,
        error: "這個地址不像在這三區裡。請再核對，或改在地圖上點相對位置。",
        candidates,
      };
    }
    return { ok: true as const, candidates: inRange };
  });

function finishCoords(lat: number, lng: number, url: string) {
  if (!inAcceptBounds(lat, lng)) {
    const near = nearestArea(lat, lng);
    return {
      ok: false as const,
      error: `這個座標距校園約 ${Math.round(near.meters)} 公尺，超出三區範圍。請改點地圖上的相對位置。`,
      lat,
      lng,
    };
  }
  const area = detectArea(lat, lng);
  if (!area) {
    return {
      ok: false as const,
      error: "這個位置不在大學城、金雞母或大田寮巷弄上。",
      lat,
      lng,
    };
  }
  return {
    ok: true as const,
    lat,
    lng,
    area,
    googleMapsUrl: url.includes("google") ? url : googleCoordUrl(lat, lng),
  };
}

async function lookupPlaces(query: string, googleKey?: string): Promise<PlaceCandidate[]> {
  const known = matchKnownShops(query);
  const google = await searchGooglePlaces(query, googleKey);
  const first = dedupeCandidates([...known, ...google]);
  if (first.some((c) => c.inBounds)) return first;

  const q = query.includes("淡水") || query.includes("淡江") ? query : `${query} 淡水`;
  const photon = await searchPhoton(q);
  if (photon.some((c) => c.inBounds)) return dedupeCandidates([...first, ...photon]);
  const nominatim = await searchNominatim(q);
  if (nominatim.some((c) => c.inBounds)) return dedupeCandidates([...first, ...nominatim]);
  const overpass = await searchOverpass(query);
  return dedupeCandidates([...first, ...photon, ...nominatim, ...overpass]);
}

function dedupeCandidates(list: PlaceCandidate[]): PlaceCandidate[] {
  const seen = new Set<string>();
  return list.filter((c) => {
    const key = `${c.lat.toFixed(5)},${c.lng.toFixed(5)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function searchGooglePlaces(query: string, clientKey?: string): Promise<PlaceCandidate[]> {
  const key = clientKey || process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return [];
  try {
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.googleMapsUri",
      },
      body: JSON.stringify({
        textQuery: query.includes("淡水") || query.includes("淡江") ? query : `${query} 淡水 淡江`,
        languageCode: "zh-TW",
        regionCode: "TW",
        maxResultCount: 8,
        locationBias: {
          circle: {
            center: { latitude: MAP_CENTER[0], longitude: MAP_CENTER[1] },
            radius: 1200,
          },
        },
      }),
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      places?: Array<{
        displayName?: { text?: string };
        formattedAddress?: string;
        location?: { latitude?: number; longitude?: number };
        googleMapsUri?: string;
      }>;
    };
    return (json.places ?? [])
      .map((place) => {
        const lat = place.location?.latitude;
        const lng = place.location?.longitude;
        if (lat == null || lng == null) return null;
        const name = place.displayName?.text || query;
        const cand = toCandidate(name, place.formattedAddress || "", lat, lng, "google");
        if (place.googleMapsUri) cand.googleMapsUrl = place.googleMapsUri;
        return cand;
      })
      .filter((c): c is PlaceCandidate => c !== null);
  } catch {
    return [];
  }
}

async function searchPhoton(q: string): Promise<PlaceCandidate[]> {
  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", q);
  url.searchParams.set("lat", String(MAP_CENTER[0]));
  url.searchParams.set("lon", String(MAP_CENTER[1]));
  url.searchParams.set("limit", "8");
  url.searchParams.set("lang", "zh");
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "TKU-Food-Map/1.0", Accept: "application/json" },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      features?: Array<{
        geometry?: { coordinates?: [number, number] };
        properties?: { name?: string; street?: string; housenumber?: string; city?: string; district?: string };
      }>;
    };
    return (json.features ?? [])
      .map((f) => {
        const coords = f.geometry?.coordinates;
        if (!coords || coords.length < 2) return null;
        const lng = coords[0];
        const lat = coords[1];
        const p = f.properties ?? {};
        const address = [p.housenumber, p.street, p.district, p.city].filter(Boolean).join(" ");
        const name = p.name || q;
        return toCandidate(name, address, lat, lng, "photon");
      })
      .filter((c): c is PlaceCandidate => c !== null);
  } catch {
    return [];
  }
}

async function searchNominatim(q: string): Promise<PlaceCandidate[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "6");
  url.searchParams.set("countrycodes", "tw");
  url.searchParams.set("viewbox", "121.4442,25.1808,121.4574,25.1705");
  url.searchParams.set("bounded", "0");
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "TKU-Food-Map/1.0", Accept: "application/json" },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as Array<{
      lat: string;
      lon: string;
      display_name: string;
      name?: string;
    }>;
    return json.map((hit) =>
      toCandidate(hit.name || q, hit.display_name, Number(hit.lat), Number(hit.lon), "nominatim"),
    );
  } catch {
    return [];
  }
}

function toCandidate(
  name: string,
  address: string,
  lat: number,
  lng: number,
  source: PlaceCandidate["source"],
): PlaceCandidate {
  return {
    name,
    address,
    lat,
    lng,
    area: detectArea(lat, lng),
    inBounds: inAcceptBounds(lat, lng),
    source,
    googleMapsUrl: googleCoordUrl(lat, lng, name),
  };
}

async function searchOverpass(q: string): Promise<PlaceCandidate[]> {
  const name = q.replace(/["\\]/g, "").slice(0, 40);
  if (name.length < 2) return [];
  const body = `[out:json][timeout:8];
(
  nwr["name"~"${name}",i](25.1714,121.4434,25.1808,121.4538);
);
out center 8;`;
  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: {
        "User-Agent": "TKU-Food-Map/1.0",
        "Content-Type": "text/plain",
      },
      body,
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      elements?: Array<{
        lat?: number;
        lon?: number;
        center?: { lat: number; lon: number };
        tags?: { name?: string; "addr:full"?: string; "addr:street"?: string; "addr:housenumber"?: string };
      }>;
    };
    return (json.elements ?? [])
      .map((el) => {
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (lat == null || lng == null) return null;
        const tags = el.tags ?? {};
        const address = tags["addr:full"] || [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
        return toCandidate(tags.name || q, address, lat, lng, "nominatim");
      })
      .filter((c): c is PlaceCandidate => c !== null);
  } catch {
    return [];
  }
}

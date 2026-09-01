export const AREAS = ["university_town", "jinjimu", "datianliao"] as const;
export type Area = (typeof AREAS)[number];

export const AREA_LABEL: Record<Area, string> = {
  university_town: "大學城",
  jinjimu: "金雞母",
  datianliao: "大田寮",
};

export const ZONE_COLOR: Record<Area, string> = {
  university_town: "#2f9e3e",
  jinjimu: "#f08a3a",
  datianliao: "#e07a4a",
};

export const AREA_HINT: Record<Area, string> = {
  university_town: "北新路 182 巷、力霸大學城、Hi-City",
  jinjimu: "北新路 184 巷，金雞母一、二期",
  datianliao: "學府路、體育館／操場出入口（香豆富一帶）",
};

export const CATEGORIES = ["rice", "noodle", "snack", "drink", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABEL: Record<Category, string> = {
  rice: "飯",
  noodle: "麵",
  snack: "小吃",
  drink: "飲料",
  other: "其他",
};

/** Leaflet [lat, lng] */
export type LatLng = [number, number];

/**
 * Corridors buffered from OSM ways + community polygons (Nominatim 2026-09-01).
 * Not bounding boxes. Shops sit on the alley, not across campus.
 */
export const ZONE_POLYGONS: Record<Area, LatLng[][]> = {
  university_town: [
    [
      [25.177942, 121.447500],
      [25.177904, 121.447691],
      [25.177841, 121.448100],
      [25.177876, 121.448213],
      [25.177930, 121.448404],
      [25.178001, 121.448489],
      [25.178088, 121.448595],
      [25.178416, 121.448873],
      [25.178368, 121.448875],
      [25.178975, 121.448973],
      [25.178829, 121.450057],
      [25.178144, 121.449943],
      [25.177830, 121.449757],
      [25.177488, 121.449467],
      [25.177277, 121.449282],
      [25.177171, 121.449087],
      [25.177038, 121.448882],
      [25.176920, 121.448505],
      [25.176849, 121.448072],
      [25.176928, 121.447499],
      [25.176974, 121.447266],
    ],
    [
      [25.177380, 121.448337],
      [25.177627, 121.448886],
      [25.176981, 121.449240],
      [25.176734, 121.448691],
    ],
    [
      [25.177632, 121.448896],
      [25.177964, 121.449693],
      [25.177308, 121.450027],
      [25.176976, 121.449230],
    ],
    [
      [25.177362, 121.449033],
      [25.177569, 121.449534],
      [25.176913, 121.449864],
      [25.176706, 121.449363],
    ],
    [
      [25.178772, 121.447162],
      [25.178775, 121.448071],
      [25.178792, 121.448175],
      [25.178829, 121.448306],
      [25.178871, 121.448428],
      [25.179262, 121.449308],
      [25.179503, 121.449767],
      [25.179683, 121.450097],
      [25.178989, 121.450561],
      [25.178803, 121.450223],
      [25.178542, 121.449722],
      [25.178137, 121.448812],
      [25.178061, 121.448596],
      [25.178002, 121.448375],
      [25.177963, 121.448099],
      [25.177960, 121.447166],
    ],
    [
      [25.177451, 121.448300],
      [25.177497, 121.448483],
      [25.177611, 121.448769],
      [25.177705, 121.448900],
      [25.177813, 121.449009],
      [25.178037, 121.449178],
      [25.178192, 121.449290],
      [25.178192, 121.448949],
      [25.178054, 121.448713],
      [25.177864, 121.448335],
    ],
    [
      [25.177025, 121.448413],
      [25.176774, 121.448541],
      [25.176807, 121.448628],
      [25.177354, 121.450075],
      [25.177554, 121.450074],
      [25.177666, 121.449927],
      [25.177304, 121.449063],
    ],
  ],
  jinjimu: [
    [
      [25.178704, 121.449463],
      [25.178645, 121.450023],
      [25.178476, 121.450422],
      [25.178348, 121.450709],
      [25.178172, 121.451045],
      [25.178051, 121.451274],
      [25.177866, 121.451677],
      [25.177503, 121.451866],
      [25.177555, 121.451962],
      [25.176795, 121.451426],
      [25.176956, 121.451147],
      [25.177189, 121.450932],
      [25.177243, 121.450832],
      [25.177392, 121.450545],
      [25.177554, 121.450237],
      [25.177668, 121.449980],
      [25.177771, 121.449775],
      [25.177808, 121.449355],
    ],
    [
      [25.177472, 121.451401],
      [25.177389, 121.451350],
      [25.177231, 121.451240],
      [25.177057, 121.451118],
      [25.176904, 121.451009],
      [25.177294, 121.450339],
      [25.177445, 121.450446],
      [25.177617, 121.450566],
      [25.177765, 121.450670],
      [25.177822, 121.450705],
    ],
    [
      [25.177405, 121.451621],
      [25.177314, 121.451574],
      [25.176898, 121.451276],
      [25.176790, 121.451198],
      [25.177184, 121.450530],
      [25.177292, 121.450608],
      [25.177698, 121.450900],
    ],
    [
      [25.176894, 121.450842],
      [25.176354, 121.451687],
      [25.176505, 121.451784],
      [25.176660, 121.451780],
      [25.176777, 121.451669],
      [25.176771, 121.451791],
      [25.177033, 121.451985],
      [25.177090, 121.451987],
      [25.177121, 121.451850],
      [25.177046, 121.451783],
      [25.177325, 121.451367],
      [25.177471, 121.451322],
      [25.177408, 121.451221],
    ],
    [
      [25.177449, 121.450110],
      [25.177393, 121.450126],
      [25.177094, 121.450656],
      [25.176999, 121.450828],
      [25.177544, 121.451205],
      [25.177600, 121.451099],
      [25.177859, 121.450610],
      [25.177705, 121.450487],
      [25.177784, 121.450349],
    ],
  ],
  datianliao: [
    [
      [25.173106, 121.447584],
      [25.172911, 121.447240],
      [25.172821, 121.446827],
      [25.172653, 121.446322],
      [25.172399, 121.445392],
      [25.172588, 121.444721],
      [25.173005, 121.444414],
      [25.173435, 121.444386],
      [25.173938, 121.444546],
      [25.174599, 121.445108],
      [25.174674, 121.446160],
      [25.174909, 121.445968],
      [25.175175, 121.445867],
      [25.175482, 121.445856],
      [25.175827, 121.445923],
      [25.176211, 121.446108],
      [25.176499, 121.446386],
      [25.176737, 121.446756],
      [25.176876, 121.447279],
      [25.176895, 121.447633],
      [25.176870, 121.447899],
      [25.176286, 121.448612],
      [25.175918, 121.448203],
      [25.175903, 121.447643],
      [25.175833, 121.447208],
      [25.175689, 121.447040],
      [25.175388, 121.446946],
      [25.175253, 121.446996],
      [25.174791, 121.447172],
      [25.174379, 121.447052],
      [25.173754, 121.446568],
      [25.173538, 121.445548],
      [25.173259, 121.445464],
      [25.173595, 121.445978],
      [25.173769, 121.446505],
      [25.173932, 121.446978],
    ],
  ],
};

/** Academic hill — east edge stops before the athletic fields. */
export const CAMPUS_POLYGON: LatLng[] = [
  [25.17332, 121.44499],
  [25.17339, 121.44702],
  [25.17346, 121.44861],
  [25.17420, 121.45110],
  [25.17570, 121.45110],
  [25.17675, 121.44877],
  [25.17634, 121.44761],
  [25.17583, 121.44699],
  [25.17525, 121.44780],
  [25.17462, 121.44682],
  [25.17413, 121.44541],
];

export const CAMPUS_CENTER: LatLng = [25.17515, 121.44915];

export const LABEL_AT: Record<Area, LatLng> = {
  university_town: [25.17755, 121.44770],
  jinjimu: [25.17690, 121.45155],
  datianliao: [25.17410, 121.44545],
};

export const ROADS: { name: string; line: LatLng[] }[] = [
  {
    name: "北新路182巷",
    line: [
      [25.177458, 121.447383],
      [25.177345, 121.448086],
      [25.177484, 121.448643],
      [25.177788, 121.449031],
      [25.178256, 121.449409],
      [25.178902, 121.449515],
    ],
  },
  {
    name: "北新路184巷",
    line: [
      [25.178256, 121.449409],
      [25.178072, 121.450201],
      [25.177782, 121.450795],
      [25.177541, 121.451332],
      [25.177175, 121.451694],
    ],
  },
  {
    name: "學府路",
    line: [
      [25.173519, 121.447281],
      [25.173124, 121.446150],
      [25.172889, 121.445309],
      [25.173347, 121.444925],
      [25.174214, 121.446364],
      [25.175435, 121.446401],
      [25.176132, 121.446754],
      [25.176399, 121.447638],
      [25.176529, 121.448135],
    ],
  },
];

export const MAP_BOUNDS: { south: number; north: number; west: number; east: number } = {
  south: 25.1718,
  north: 25.1802,
  west: 121.4438,
  east: 121.4534,
};

export const MAP_CENTER: LatLng = [25.17585, 121.44845];
export const MAP_DEFAULT_ZOOM = 16.7;

const ACCEPT = {
  south: 25.1714,
  north: 25.1808,
  west: 121.4434,
  east: 121.4538,
};

export function inAcceptBounds(lat: number, lng: number): boolean {
  return lat >= ACCEPT.south && lat <= ACCEPT.north && lng >= ACCEPT.west && lng <= ACCEPT.east;
}

function pointInPolygon(lat: number, lng: number, ring: LatLng[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const yi = ring[i][0],
      xi = ring[i][1];
    const yj = ring[j][0],
      xj = ring[j][1];
    const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function detectArea(lat: number, lng: number): Area | null {
  const order: Area[] = ["university_town", "jinjimu", "datianliao"];
  for (const area of order) {
    for (const ring of ZONE_POLYGONS[area]) {
      if (pointInPolygon(lat, lng, ring)) return area;
    }
  }
  return null;
}

export function nearestArea(lat: number, lng: number): { area: Area; meters: number } {
  const centroids: Record<Area, LatLng> = {
    university_town: [25.17746, 121.44856],
    jinjimu: [25.17721, 121.45101],
    datianliao: [25.17427, 121.44629],
  };
  let best: { area: Area; meters: number } = { area: "university_town", meters: Infinity };
  for (const area of AREAS) {
    const meters = haversine(lat, lng, centroids[area][0], centroids[area][1]);
    if (meters < best.meters) best = { area, meters };
  }
  return best;
}

export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function googleSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function googleCoordUrl(lat: number, lng: number, name?: string): string {
  const q = name ? `${name} @${lat},${lng}` : `${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function parseGoogleMapsUrl(raw: string): { lat: number; lng: number } | null {
  const url = raw.trim();
  if (!url) return null;
  const at = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (at) return { lat: Number(at[1]), lng: Number(at[2]) };
  const bang = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (bang) return { lat: Number(bang[1]), lng: Number(bang[2]) };
  try {
    const u = new URL(url);
    for (const key of ["q", "query", "ll", "center"]) {
      const v = u.searchParams.get(key);
      if (!v) continue;
      const m = v.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
      if (m) return { lat: Number(m[1]), lng: Number(m[2]) };
    }
  } catch {
    /* ignore */
  }
  return null;
}

export type PlaceCandidate = {
  name: string;
  address: string;
  lat: number;
  lng: number;
  area: Area | null;
  inBounds: boolean;
  source: "photon" | "nominatim" | "google" | "known";
  googleMapsUrl: string;
};

export function formatMeters(m: number): string {
  if (m < 1000) return `${Math.round(m)} 公尺`;
  return `${(m / 1000).toFixed(1)} 公里`;
}

export function assignSpotNumbers(spots: Array<{ id: string; area: Area; name: string }>): Record<string, number> {
  const sorted = [...spots].sort((a, b) => {
    const d = AREAS.indexOf(a.area) - AREAS.indexOf(b.area);
    if (d !== 0) return d;
    return a.name.localeCompare(b.name, "zh-Hant");
  });
  const out: Record<string, number> = {};
  sorted.forEach((s, i) => {
    out[s.id] = i + 1;
  });
  return out;
}


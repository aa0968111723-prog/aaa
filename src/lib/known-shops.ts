import {
  googleCoordUrl,
  inAcceptBounds,
  type Area,
  type PlaceCandidate,
} from "@/lib/geo";

/** Verified 2026-09 shops only. Used as instant lookup when OSM misses Taiwan names. */
export const KNOWN_SHOPS: Array<{
  name: string;
  aliases: string[];
  area: Area;
  lat: number;
  lng: number;
  address: string;
  relativeNote: string;
  dish: string;
}> = [
  {
    name: "椒麻雞大王",
    aliases: ["淡大椒麻雞", "淡大椒麻雞餐坊", "孟王椒麻雞"],
    area: "university_town",
    lat: 25.177164,
    lng: 121.449402,
    address: "新北市淡水區北新路182巷5弄31號",
    relativeNote: "大學城 7-11 旁",
    dish: "無骨椒麻雞腿飯",
  },
  {
    name: "力霸椒麻雞",
    aliases: ["力霸"],
    area: "university_town",
    lat: 25.17732,
    lng: 121.44922,
    address: "新北市淡水區北新路182巷5弄18號",
    relativeNote: "182巷5弄，椒麻雞大王同一條",
    dish: "力霸椒麻雞",
  },
  {
    name: "狂一鍋 淡水北新店",
    aliases: ["狂一鍋", "狂一鍋淡水", "狂一鍋北新"],
    area: "university_town",
    lat: 25.177484,
    lng: 121.448643,
    address: "新北市淡水區北新路182巷16號2樓之1",
    relativeNote: "182巷16號二樓",
    dish: "功夫排骨酥鍋",
  },
  {
    name: "嗜甜",
    aliases: ["嗜甜淡大店", "Sugar Holic", "sugarholic"],
    area: "jinjimu",
    lat: 25.176925,
    lng: 121.450933,
    address: "新北市淡水區北新路184巷142弄23號",
    relativeNote: "金雞母社區，142弄底",
    dish: "焦糖海鹽戚風",
  },
  {
    name: "Otto Pasta",
    aliases: ["OTTO PASTA", "otto pasta", "奧托"],
    area: "jinjimu",
    lat: 25.177085,
    lng: 121.450773,
    address: "新北市淡水區北新路184巷142弄12號",
    relativeNote: "金雞母社區，嗜甜同一條弄",
    dish: "培根蛋汁義大利麵",
  },
  {
    name: "大吉祥香豆富",
    aliases: ["香豆富"],
    area: "datianliao",
    lat: 25.1749,
    lng: 121.4462,
    address: "新北市淡水區學府路171號",
    relativeNote: "學府路，體育館／操場出入口一帶",
    dish: "麻辣鴨血臭豆腐",
  },
  {
    name: "淡水鴉片粉圓",
    aliases: ["鴉片粉圓", "淡江鴉片粉圓"],
    area: "datianliao",
    lat: 25.17435,
    lng: 121.44595,
    address: "新北市淡水區學府路162號",
    relativeNote: "學府路162號，香豆富附近",
    dish: "鴉片粉圓",
  },
];

function normalize(value: string) {
  return value.replace(/\s+/g, "").toLowerCase();
}

export function findKnownShop(name: string) {
  const q = normalize(name);
  if (q.length < 2) return null;
  return KNOWN_SHOPS.find((shop) => normalize(shop.name) === q) ?? null;
}

export function matchKnownShops(query: string): PlaceCandidate[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  return KNOWN_SHOPS.filter((shop) => {
    const names = [shop.name, ...shop.aliases].map(normalize);
    return names.some((n) => n.includes(q) || q.includes(n));
  }).map((shop) => ({
    name: shop.name,
    address: shop.address,
    lat: shop.lat,
    lng: shop.lng,
    area: shop.area,
    inBounds: inAcceptBounds(shop.lat, shop.lng),
    source: "known" as const,
    googleMapsUrl: googleCoordUrl(shop.lat, shop.lng, shop.name),
  }));
}

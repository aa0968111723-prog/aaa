import { AREA_LABEL, assignSpotNumbers, type Area } from "@/lib/geo";
import type { FoodSpot } from "@/lib/spots";

export function orderedSpots(spots: FoodSpot[]): Array<FoodSpot & { n: number }> {
  const numbers = assignSpotNumbers(spots);
  return [...spots]
    .sort((a, b) => (numbers[a.id] ?? 0) - (numbers[b.id] ?? 0))
    .map((s) => ({ ...s, n: numbers[s.id] ?? 0 }));
}

function cell(value: string | number | null | undefined) {
  return String(value ?? "").replaceAll("\t", " ").replaceAll("\n", " ");
}

export function spotsTsv(spots: FoodSpot[]): string {
  const rows = orderedSpots(spots);
  const header = ["編號", "區域", "店名", "必吃", "地址", "相對位置", "緯度", "經度", "Google地圖"].join("\t");
  const body = rows.map((s) =>
    [
      s.n,
      AREA_LABEL[s.area],
      s.name,
      s.dish,
      s.address,
      s.relativeNote,
      s.lat.toFixed(6),
      s.lng.toFixed(6),
      s.googleMapsUrl,
    ]
      .map(cell)
      .join("\t"),
  );
  return [header, ...body].join("\n");
}

export function spotsCsv(spots: FoodSpot[]): string {
  const rows = orderedSpots(spots);
  const esc = (v: string | number | null | undefined) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const header = ["編號", "區域", "店名", "必吃", "地址", "相對位置", "緯度", "經度", "Google地圖"].map(esc).join(",");
  const body = rows.map((s) =>
    [
      s.n,
      AREA_LABEL[s.area],
      s.name,
      s.dish,
      s.address,
      s.relativeNote,
      s.lat.toFixed(6),
      s.lng.toFixed(6),
      s.googleMapsUrl,
    ]
      .map(esc)
      .join(","),
  );
  return [header, ...body].join("\n");
}

export function grokDrawPrompt(spots: FoodSpot[]): string {
  const rows = orderedSpots(spots);
  const byArea: Record<Area, typeof rows> = {
    university_town: [],
    jinjimu: [],
    datianliao: [],
  };
  for (const s of rows) byArea[s.area].push(s);
  const block = (area: Area) => {
    const items = byArea[area];
    if (items.length === 0) return `${AREA_LABEL[area]}：尚無`;
    return `${AREA_LABEL[area]}\n${items
      .map(
        (s) =>
          `${s.n}. ${s.name}｜${s.lat.toFixed(6)},${s.lng.toFixed(6)}｜${s.address || s.relativeNote || ""}｜${s.dish || ""}`,
      )
      .join("\n")}`;
  };
  return [
    "請畫一張淡江大學三區美食地圖海報，A4 橫式。",
    "風格：書籤風，檸檬黃到蜜桃的直向漸層，深藍字，左上打坐小孩（杏色線稿蓮花坐）＋綠色小烏龜（頭上小花）。",
    "標題只寫「美食地圖製作收集」。範圍只有大學城（北新路182巷）、金雞母（北新路184巷）、大田寮（學府路／體育館出口），不要水源街、不要淡水老街。",
    "一張連在一起的示意地圖：左大學城、右金雞母、下大田寮，校園淡藍虛線，編號圓點對右側店名清單。",
    "",
    block("university_town"),
    "",
    block("jinjimu"),
    "",
    block("datianliao"),
  ].join("\n");
}

export const GOOGLE_KEY_STORAGE = "tku-food-google-places-key";

export function readGoogleKey(): string {
  try {
    return localStorage.getItem(GOOGLE_KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
}

export function writeGoogleKey(value: string) {
  localStorage.setItem(GOOGLE_KEY_STORAGE, value.trim());
}

import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { Download, FileImage, FileText, Loader2, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ClubMascots } from "@/components/club-mascots";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { grokDrawPrompt } from "@/lib/export-data";
import {
  AREA_LABEL,
  AREAS,
  CAMPUS_CENTER,
  CAMPUS_POLYGON,
  LABEL_AT,
  MAP_BOUNDS,
  ROADS,
  ZONE_COLOR,
  ZONE_POLYGONS,
  assignSpotNumbers,
  type Area,
  type LatLng,
} from "@/lib/geo";
import type { FoodSpot } from "@/lib/spots";

const POSTER_W = 1485;
const POSTER_H = 1050;
const MAP_W = 860;
const MAP_H = 780;
const PAD = 28;

function project(lat: number, lng: number): [number, number] {
  const x = ((lng - MAP_BOUNDS.west) / (MAP_BOUNDS.east - MAP_BOUNDS.west)) * (MAP_W - PAD * 2) + PAD;
  const y = ((MAP_BOUNDS.north - lat) / (MAP_BOUNDS.north - MAP_BOUNDS.south)) * (MAP_H - PAD * 2) + PAD;
  return [x, y];
}

function ringPath(ring: LatLng[]): string {
  return (
    ring
      .map((pt, i) => {
        const [x, y] = project(pt[0], pt[1]);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ") + " Z"
  );
}

function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
}

async function capture(node: HTMLElement): Promise<string> {
  await document.fonts.ready;
  return toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: "#fff4c8",
    width: POSTER_W,
    height: POSTER_H,
    skipFonts: true,
  });
}

function downloadUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export function ExportSheet({ spots }: { spots: FoodSpot[] }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"png" | "pdf" | null>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const numbers = assignSpotNumbers(spots);

  async function run(kind: "png" | "pdf") {
    const node = posterRef.current;
    if (!node) return;
    setBusy(kind);
    try {
      await new Promise<void>((r) => requestAnimationFrame(() => r()));
      const dataUrl = await capture(node);
      const base = `美食地圖製作收集-${stamp()}`;
      if (kind === "png") {
        downloadUrl(dataUrl, `${base}.png`);
      } else {
        const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
        const w = pdf.internal.pageSize.getWidth();
        const h = pdf.internal.pageSize.getHeight();
        pdf.addImage(dataUrl, "PNG", 0, 0, w, h);
        pdf.save(`${base}.pdf`);
      }
      toast.success(kind === "png" ? "已下載 PNG" : "已下載 PDF");
    } catch {
      toast.error("匯出失敗，請再試一次。");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="rounded-full"
        aria-label="匯出"
        onClick={() => setOpen(true)}
      >
        <Download />
        <span className="hidden sm:inline">匯出</span>
      </Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="h-[min(92dvh,820px)]">
          <DrawerHeader>
            <DrawerTitle>匯出海報</DrawerTitle>
            <DrawerDescription>下載書籤風 A4 橫式海報，或複製生圖說明。</DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
            <div className="mx-auto h-[242px] w-[342px] overflow-hidden rounded-2xl border border-line md:h-[420px] md:w-[594px]">
              <div
                className="origin-top-left scale-[0.23] md:scale-[0.4]"
                style={{ width: POSTER_W, height: POSTER_H }}
              >
                <Poster spots={spots} numbers={numbers} />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3">
            <Button className="flex-1" disabled={!!busy} onClick={() => void run("png")}>
              {busy === "png" ? <Loader2 className="animate-spin" /> : <FileImage />}
              PNG
            </Button>
            <Button className="flex-1" variant="secondary" disabled={!!busy} onClick={() => void run("pdf")}>
              {busy === "pdf" ? <Loader2 className="animate-spin" /> : <FileText />}
              PDF
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                void navigator.clipboard.writeText(grokDrawPrompt(spots));
                toast.success("已複製生圖說明");
              }}
            >
              <Sparkles />
              生圖說明
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
      <div
        aria-hidden
        style={{
          position: "fixed",
          left: "-10000px",
          top: 0,
          width: POSTER_W,
          height: POSTER_H,
          pointerEvents: "none",
          zIndex: -1,
        }}
      >
        <Poster ref={posterRef} spots={spots} numbers={numbers} />
      </div>
    </>
  );
}

function Poster({
  ref,
  spots,
  numbers,
}: {
  ref?: React.Ref<HTMLDivElement>;
  spots: FoodSpot[];
  numbers: Record<string, number>;
}) {
  const grouped = AREAS.map((area) => ({
    area,
    items: spots
      .filter((s) => s.area === area)
      .sort((a, b) => (numbers[a.id] ?? 0) - (numbers[b.id] ?? 0)),
  }));
  const listSize = spots.length > 16 ? 13 : 15;

  return (
    <div
      ref={ref}
      className="club-header relative overflow-hidden text-ink"
      data-poster="true"
      style={{ width: POSTER_W, height: POSTER_H }}
    >
      <div className="absolute left-8 top-7 flex items-center gap-4">
        <ClubMascots className="h-28 w-44" />
        <div>
          <p className="font-display text-5xl font-bold tracking-wide">美食地圖製作收集</p>
          <p className="mt-2 text-lg text-ink/75">大學城 · 金雞母 · 大田寮</p>
        </div>
      </div>
      <p className="absolute right-10 top-10 text-right text-sm text-ink/60">
        編號對店名
        <br />
        手機開 Google 地圖導航
      </p>

      <div className="absolute bottom-8 left-8 right-8 top-40 flex gap-6">
        <div className="overflow-hidden rounded-[28px] border-2 border-line bg-surface shadow-sm">
          <svg width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`}>
            <rect width={MAP_W} height={MAP_H} fill="#fffdf4" />
            <path d={ringPath(CAMPUS_POLYGON)} fill="#e8eefc" stroke="#9db0d4" strokeWidth="2" strokeDasharray="5 7" />
            {AREAS.map((area) =>
              ZONE_POLYGONS[area].map((ring, i) => (
                <path
                  key={`${area}-${i}`}
                  d={ringPath(ring)}
                  fill={ZONE_COLOR[area]}
                  fillOpacity="0.28"
                  stroke={ZONE_COLOR[area]}
                  strokeWidth="2.5"
                />
              )),
            )}
            {ROADS.map((road) => (
              <polyline
                key={road.name}
                fill="none"
                stroke="#7aa3e8"
                strokeWidth="3"
                strokeLinecap="round"
                points={road.line.map((pt) => project(pt[0], pt[1]).join(",")).join(" ")}
              />
            ))}
            {AREAS.map((area) => {
              const [x, y] = project(LABEL_AT[area][0], LABEL_AT[area][1]);
              return (
                <g key={`label-${area}`}>
                  <rect x={x - 36} y={y - 14} width="72" height="28" rx="14" fill="#fffdf4" stroke={ZONE_COLOR[area]} strokeWidth="2" />
                  <text x={x} y={y + 5} textAnchor="middle" fontFamily="Zen Maru Gothic, Noto Sans TC, sans-serif" fontSize="14" fontWeight="700" fill={ZONE_COLOR[area]}>
                    {AREA_LABEL[area]}
                  </text>
                </g>
              );
            })}
            {spots.map((spot) => {
              const [x, y] = project(spot.lat, spot.lng);
              const n = numbers[spot.id] ?? 0;
              return (
                <g key={spot.id}>
                  <circle cx={x} cy={y} r="13" fill={ZONE_COLOR[spot.area]} stroke="#fffdf4" strokeWidth="3" />
                  <text x={x} y={y + 5} textAnchor="middle" fontFamily="Zen Maru Gothic, Noto Sans TC, sans-serif" fontSize="12" fontWeight="700" fill="#fff">
                    {n}
                  </text>
                </g>
              );
            })}
            {(() => {
              const [cx, cy] = project(CAMPUS_CENTER[0], CAMPUS_CENTER[1]);
              return (
                <text x={cx} y={cy} textAnchor="middle" fontFamily="Zen Maru Gothic, Noto Sans TC, sans-serif" fontSize="13" fill="#5a6a88" letterSpacing="3">
                  淡江大學
                </text>
              );
            })()}
          </svg>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden rounded-[28px] border-2 border-line bg-surface p-6">
          {grouped.map(({ area, items }) => (
            <section key={area} className="min-h-0">
              <h2 className="font-display text-xl font-bold" style={{ color: ZONE_COLOR[area] }}>
                {AREA_LABEL[area]}
                <span className="ml-2 text-sm font-medium text-ink/50">{items.length} 家</span>
              </h2>
              {items.length === 0 ? (
                <p className="mt-1 text-sm text-muted">還沒有推薦</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {items.map((spot) => (
                    <li key={spot.id} className="flex items-baseline gap-2 leading-snug" style={{ fontSize: listSize }}>
                      <span
                        className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                        style={{ background: ZONE_COLOR[spot.area] }}
                      >
                        {numbers[spot.id]}
                      </span>
                      <span className="font-medium">{spot.name}</span>
                      <span className="truncate text-sm text-muted">
                        {spot.dish ? `${spot.dish} · ` : ""}
                        {spot.relativeNote || spot.address || AREA_LABEL[spot.area]}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

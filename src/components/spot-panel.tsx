import { Copy, ExternalLink, MapPinned } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AREA_LABEL, CATEGORY_LABEL, type Area } from "@/lib/geo";
import type { FoodSpot } from "@/lib/spots";
import { cn } from "@/lib/utils";

const TONE: Record<Area, "town" | "jin" | "tian"> = {
  university_town: "town",
  jinjimu: "jin",
  datianliao: "tian",
};

export function SpotPanel({
  spots,
  selectedId,
  onSelect,
  filterArea,
  numbers,
}: {
  spots: FoodSpot[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  filterArea: Area | "all";
  numbers?: Record<string, number>;
}) {
  const visible = spots
    .filter((s) => filterArea === "all" || s.area === filterArea)
    .sort((a, b) => (numbers?.[a.id] ?? 0) - (numbers?.[b.id] ?? 0));
  const selected = spots.find((s) => s.id === selectedId) ?? null;

  return (
    <aside
      className={cn(
        "flex min-h-0 flex-col border-t border-line bg-surface md:w-[22rem] md:border-l md:border-t-0",
        visible.length === 0 ? "max-md:flex-none" : "max-md:max-h-[32%]",
      )}
    >
      {selected ? <SpotDetail spot={selected} n={numbers?.[selected.id]} /> : null}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {visible.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted">這區還沒有店。當第一個推薦的人吧。</p>
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((spot) => (
              <li key={spot.id}>
                <button
                  type="button"
                  onClick={() => onSelect(spot.id)}
                  className={cn(
                    "flex min-h-12 w-full items-start gap-2 px-4 py-3 text-left",
                    selectedId === spot.id ? "bg-bg" : "hover:bg-bg/70",
                  )}
                >
                  {numbers?.[spot.id] ? (
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground">
                      {numbers[spot.id]}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1">
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className="font-medium text-ink">{spot.name}</span>
                      <Badge tone={TONE[spot.area]}>{AREA_LABEL[spot.area]}</Badge>
                    </span>
                    <span className="text-xs text-muted">
                      {CATEGORY_LABEL[spot.category]}
                      {spot.dish ? ` · ${spot.dish}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

function SpotDetail({ spot, n }: { spot: FoodSpot; n?: number }) {
  const maps = spot.googleMapsUrl;
  const coord = `${spot.lat.toFixed(6)}, ${spot.lng.toFixed(6)}`;
  return (
    <div className="border-b border-line px-5 py-4">
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-display text-lg text-ink">
          {n ? `${n}. ` : ""}
          {spot.name}
        </h2>
        <Badge tone={TONE[spot.area]}>{AREA_LABEL[spot.area]}</Badge>
      </div>
      {spot.dish ? <p className="mt-1 text-sm text-ink">{spot.dish}</p> : null}
      {spot.note ? <p className="mt-1 text-sm text-muted">{spot.note}</p> : null}
      {spot.relativeNote ? (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-muted">
          <MapPinned className="mt-0.5 size-3.5 shrink-0" />
          {spot.relativeNote}
        </p>
      ) : null}
      {spot.address ? <p className="mt-1 text-xs text-muted">{spot.address}</p> : null}
      <p className="mt-1 font-mono text-xs text-muted">{coord}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {maps ? (
          <Button asChild variant="secondary" size="sm">
            <a href={maps} target="_blank" rel="noreferrer">
              <ExternalLink />
              開 Google 地圖
            </a>
          </Button>
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            void navigator.clipboard.writeText(coord);
            toast.success("已複製座標");
          }}
        >
          <Copy />
          座標
        </Button>
      </div>
    </div>
  );
}

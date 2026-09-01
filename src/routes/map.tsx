import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { AddSpotSheet } from "@/components/add-spot-form";
import { ClubMascots } from "@/components/club-mascots";
import { ExportSheet } from "@/components/export-sheet";
import { FoodMap } from "@/components/food-map";
import { PartnerShareSheet } from "@/components/partner-share-sheet";
import { PinsSheet } from "@/components/pins-sheet";
import { SpotPanel } from "@/components/spot-panel";
import { Button } from "@/components/ui/button";
import { AREA_LABEL, AREAS, assignSpotNumbers, type Area } from "@/lib/geo";
import { listSpots } from "@/lib/spots";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/map")({
  loader: () => listSpots(),
  component: MapStudio,
});

function MapStudio() {
  const initialSpots = Route.useLoaderData();
  const spotsQuery = useQuery({
    queryKey: ["spots"],
    queryFn: () => listSpots(),
    initialData: initialSpots,
  });
  const spots = spotsQuery.data ?? [];
  const [filter, setFilter] = useState<Area | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [pickMode, setPickMode] = useState(false);
  const [picked, setPicked] = useState<{ lat: number; lng: number } | null>(null);

  const counts = useMemo(() => {
    const next: Record<Area | "all", number> = {
      all: spots.length,
      university_town: 0,
      jinjimu: 0,
      datianliao: 0,
    };
    for (const s of spots) next[s.area] += 1;
    return next;
  }, [spots]);

  const onSelect = useCallback((id: string | null) => setSelectedId(id), []);
  const onPick = useCallback((lat: number, lng: number) => {
    setPicked({ lat, lng });
  }, []);
  const numbers = useMemo(() => assignSpotNumbers(spots), [spots]);

  return (
    <div className="flex h-dvh flex-col">
      <header className="club-header relative z-30 border-b border-line px-3 py-2 md:px-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <ClubMascots className="h-12 w-20 shrink-0 md:h-14 md:w-24" />
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold leading-tight tracking-wide text-ink md:text-2xl">
                美食地圖製作收集
              </h1>
              <p className="mt-0.5 text-[11px] text-ink/70">後台 · 傳表單給夥伴 · 這裡標點匯出</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <PartnerShareSheet />
            <PinsSheet spots={spots} />
            <ExportSheet spots={spots} />
            <Button
              size="sm"
              className="rounded-full shadow-sm"
              aria-label="推薦"
              onClick={() => setOpen(true)}
            >
              <Plus />
              <span className="hidden sm:inline">推薦</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex gap-1 overflow-x-auto border-b border-line bg-surface/80 px-3 py-2 md:px-5">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")} label={`全部 ${counts.all}`} />
        {AREAS.map((area) => (
          <FilterChip
            key={area}
            active={filter === area}
            onClick={() => setFilter(area)}
            label={`${AREA_LABEL[area]} ${counts[area]}`}
            area={area}
          />
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="relative z-0 min-h-0 min-w-0 flex-1">
          <FoodMap
            spots={spots}
            selectedId={selectedId}
            onSelect={onSelect}
            pickMode={pickMode}
            onPick={onPick}
            filterArea={filter}
            numbers={numbers}
          />
          {pickMode ? (
            <div className="absolute bottom-5 left-1/2 z-[1200] -translate-x-1/2">
              <Button
                variant="secondary"
                className="rounded-full shadow-md"
                onClick={() => {
                  setPickMode(false);
                  setOpen(true);
                }}
              >
                取消標點
              </Button>
            </div>
          ) : null}
        </div>
        <SpotPanel
          spots={spots}
          selectedId={selectedId}
          onSelect={(id) => setSelectedId(id)}
          filterArea={filter}
          numbers={numbers}
        />
      </div>

      <AddSpotSheet
        open={open}
        onOpenChange={setOpen}
        pickMode={pickMode}
        onPickModeChange={setPickMode}
        picked={picked}
        onPickedConsumed={() => setPicked(null)}
        onCreated={() => {
          void spotsQuery.refetch();
        }}
      />
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  area,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  area?: Area;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-9 shrink-0 rounded-full border px-3 text-xs font-medium",
        active ? "border-accent bg-accent text-accent-foreground" : "border-line bg-surface text-ink",
        area === "university_town" && !active && "text-zone-town",
        area === "jinjimu" && !active && "text-zone-jin",
        area === "datianliao" && !active && "text-zone-tian",
      )}
    >
      {label}
    </button>
  );
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Check, Copy, ExternalLink, Share2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ClubMascots } from "@/components/club-mascots";
import { QuickAddForm } from "@/components/quick-add-form";
import { ShareQr } from "@/components/share-qr";
import { Button } from "@/components/ui/button";
import { AREA_LABEL, AREAS, assignSpotNumbers, type Area } from "@/lib/geo";
import { partnerFormUrl, sharePartnerForm } from "@/lib/share";
import { endorseSpot, listSpots, type FoodSpot } from "@/lib/spots";
import { cn } from "@/lib/utils";

const ENDORSED_KEY = "tku-food-endorsed-ids";

function readEndorsed(): Set<string> {
  try {
    const raw = localStorage.getItem(ENDORSED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === "string"));
  } catch {
    return new Set();
  }
}

function writeEndorsed(ids: Set<string>) {
  localStorage.setItem(ENDORSED_KEY, JSON.stringify([...ids]));
}

export function PartnerCollect({ initialSpots }: { initialSpots?: FoodSpot[] }) {
  const queryClient = useQueryClient();
  const spotsQuery = useQuery({
    queryKey: ["spots"],
    queryFn: () => listSpots(),
    initialData: initialSpots,
  });
  const spots = spotsQuery.data ?? [];
  const [endorsed, setEndorsed] = useState<Set<string>>(new Set());
  const [pageUrl, setPageUrl] = useState("");
  const numbers = useMemo(() => assignSpotNumbers(spots), [spots]);

  useEffect(() => {
    setEndorsed(readEndorsed());
    setPageUrl(partnerFormUrl());
  }, []);

  const grouped = useMemo(() => {
    const buckets: Record<Area, FoodSpot[]> = {
      university_town: [],
      jinjimu: [],
      datianliao: [],
    };
    for (const spot of spots) {
      buckets[spot.area].push(spot);
    }
    for (const area of AREAS) {
      buckets[area].sort((a, b) => {
        if (b.endorseCount !== a.endorseCount) return b.endorseCount - a.endorseCount;
        return a.name.localeCompare(b.name, "zh-Hant");
      });
    }
    return buckets;
  }, [spots]);

  const endorseMut = useMutation({
    mutationFn: (payload: { id: string; delta: 1 | -1 }) => endorseSpot({ data: payload }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["spots"] });
    },
    onError: (err: Error) => toast.error(err.message || "暫時沒記下，再點一次"),
  });

  function toggle(spot: FoodSpot, forceOn = false) {
    const already = endorsed.has(spot.id);
    if (forceOn && already) {
      toast.success(`已推 ${spot.name}`);
      return;
    }
    const next = new Set(endorsed);
    const turningOn = forceOn || !already;
    if (turningOn) next.add(spot.id);
    else next.delete(spot.id);
    setEndorsed(next);
    writeEndorsed(next);
    const delta: 1 | -1 = turningOn ? 1 : -1;
    queryClient.setQueryData<FoodSpot[]>(["spots"], (old) =>
      (old ?? spots).map((s) =>
        s.id === spot.id ? { ...s, endorseCount: Math.max(0, s.endorseCount + delta) } : s,
      ),
    );
    endorseMut.mutate({ id: spot.id, delta });
    if (turningOn) toast.success(`已推 ${spot.name}`);
  }

  async function sharePage() {
    const result = await sharePartnerForm(pageUrl || partnerFormUrl());
    if (result === "copied") toast.success("已複製，貼到 LINE 即可");
  }

  return (
    <div className="min-h-dvh">
      <header className="club-header sticky top-0 z-30 border-b border-line px-3 py-2 md:px-5">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <ClubMascots className="h-8 w-14 shrink-0 md:h-12 md:w-20" />
            <div className="min-w-0">
              <h1 className="font-display text-sm font-bold leading-tight tracking-wide text-ink md:text-xl">
                美食地圖製作收集
              </h1>
              <p className="text-xs leading-tight text-ink/70">大學城 · 金雞母 · 大田寮</p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="h-11 shrink-0 rounded-full px-3"
            onClick={() => void sharePage()}
            aria-label="傳給夥伴"
          >
            <Share2 />
            <span className="max-md:hidden">傳給夥伴</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex max-w-xl flex-col gap-5 px-3 py-5 md:px-5">
        <section className="rounded-xl border border-line bg-surface p-4 shadow-sm">
          <div className="mb-3">
            <h2 className="font-display text-lg font-bold text-ink">清點 · 打勾你推的店</h2>
            <p className="text-xs text-muted">吃過就點一下。要確認哪家，點右側開 Google 地圖。</p>
          </div>
          {spotsQuery.isLoading && spots.length === 0 ? (
            <p className="py-6 text-sm text-muted">讀取店家中…</p>
          ) : spots.length === 0 ? (
            <p className="py-6 text-sm text-muted">還沒有店。用下面表單加第一家。</p>
          ) : (
            <div className="space-y-5">
              {AREAS.map((area) => (
                <ZoneList
                  key={area}
                  area={area}
                  spots={grouped[area]}
                  endorsed={endorsed}
                  numbers={numbers}
                  onToggle={(spot) => toggle(spot)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-line bg-surface p-4 shadow-sm">
          <div className="mb-3">
            <h2 className="font-display text-lg font-bold text-ink">沒列到？加一家</h2>
            <p className="text-xs text-muted">打店名就會對位置。找不到再展開標點。</p>
          </div>
          <QuickAddForm
            spots={spots}
            onCreated={() => {
              void spotsQuery.refetch();
            }}
            onEndorseExisting={(spot) => toggle(spot, true)}
          />
        </section>

        <p className="flex items-center justify-center gap-2 text-xs text-ink/60">
          <Copy className="size-3.5" />
          按右上角傳給夥伴，貼到 LINE 即可
        </p>
        {pageUrl ? <ShareQr url={pageUrl} /> : null}
        <p className="pb-8 text-center text-xs text-ink/40">
          <Link to="/map" className="underline-offset-2 hover:underline">
            後台地圖
          </Link>
        </p>
      </main>
    </div>
  );
}

function ZoneList({
  area,
  spots,
  endorsed,
  numbers,
  onToggle,
}: {
  area: Area;
  spots: FoodSpot[];
  endorsed: Set<string>;
  numbers: Record<string, number>;
  onToggle: (spot: FoodSpot) => void;
}) {
  if (spots.length === 0) return null;
  return (
    <div>
      <p
        className={cn(
          "mb-2 font-display text-sm font-bold",
          area === "university_town" && "text-zone-town",
          area === "jinjimu" && "text-zone-jin",
          area === "datianliao" && "text-zone-tian",
        )}
      >
        {AREA_LABEL[area]}
      </p>
      <ul className="space-y-1.5">
        {spots.map((spot) => {
          const on = endorsed.has(spot.id);
          return (
            <li key={spot.id}>
              <div
                className={cn(
                  "flex min-h-12 w-full items-center gap-2 rounded-xl border px-2 py-1.5",
                  on ? "border-accent bg-lime/40" : "border-line bg-bg",
                )}
              >
                <button
                  type="button"
                  onClick={() => onToggle(spot)}
                  className="flex min-h-11 min-w-0 flex-1 items-center gap-3 px-1 text-left"
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border",
                      on
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-line bg-surface text-transparent",
                    )}
                  >
                    <Check className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-ink">
                      {numbers[spot.id] ? `${numbers[spot.id]}. ` : ""}
                      {spot.name}
                    </span>
                    {spot.dish ? <span className="block text-xs text-muted">{spot.dish}</span> : null}
                  </span>
                  <span className="shrink-0 text-xs text-muted">{spot.endorseCount} 推</span>
                </button>
                {spot.googleMapsUrl ? (
                  <a
                    href={spot.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${spot.name} Google 地圖`}
                    className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink/60 hover:bg-surface hover:text-ink"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import { useMutation } from "@tanstack/react-query";
import { ChevronDown, Loader2, MapPin, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { FoodMap } from "@/components/food-map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AREA_HINT,
  AREA_LABEL,
  AREAS,
  detectArea,
  inAcceptBounds,
  type Area,
  type PlaceCandidate,
} from "@/lib/geo";
import { matchKnownShops, findKnownShop } from "@/lib/known-shops";
import { addSpot, geocodeAddress, resolveMapsLink, searchPlaces, type FoodSpot } from "@/lib/spots";
import { readGoogleKey } from "@/lib/export-data";
import { cn } from "@/lib/utils";

type Draft = {
  lat: number;
  lng: number;
  area: Area;
  address?: string;
  googleMapsUrl?: string;
  relativeNote?: string;
  source: "geocode" | "address" | "google_url" | "map_tap";
};

function normalizeName(value: string) {
  return value.replace(/\s+/g, "").toLowerCase();
}

export function QuickAddForm({
  spots,
  onCreated,
  onEndorseExisting,
}: {
  spots: FoodSpot[];
  onCreated: () => void;
  onEndorseExisting?: (spot: FoodSpot) => void;
}) {
  const [name, setName] = useState("");
  const [dish, setDish] = useState("");
  const [note, setNote] = useState("");
  const [addressInput, setAddressInput] = useState("");
  const [mapsLink, setMapsLink] = useState("");
  const [candidates, setCandidates] = useState<PlaceCandidate[]>([]);
  const [googleUrl, setGoogleUrl] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [advanced, setAdvanced] = useState(false);
  const [pickMode, setPickMode] = useState(false);
  const appliedQuery = useRef("");

  const existingHits = useMemo(() => {
    const q = normalizeName(name);
    if (q.length < 2) return [];
    return spots.filter((spot) => {
      const n = normalizeName(spot.name);
      return n.includes(q) || q.includes(n);
    });
  }, [name, spots]);

  const searchMut = useMutation({
    mutationFn: (query: string) => {
      const googleKey = readGoogleKey();
      return searchPlaces({ data: { query, googleKey: googleKey || undefined } });
    },
    onSuccess: (res, query) => {
      const inBound = res.candidates.filter((c): c is PlaceCandidate & { area: Area } => Boolean(c.inBounds && c.area));
      setCandidates(res.candidates);
      setGoogleUrl(res.googleUrl);
      if (inBound.length === 1) {
        applyCandidate(inBound[0], query);
        toast.success(`已對上${AREA_LABEL[inBound[0].area]}`);
      } else if (inBound.length === 0) {
        setAdvanced(true);
        toast("沒找到店，貼 Google 連結或在地圖上點位置。");
      }
    },
    onError: () => {
      setAdvanced(true);
      toast.error("搜尋暫時失敗，請改貼 Google 地圖連結。");
    },
  });

  useEffect(() => {
    const q = name.trim();
    if (q.length < 2) {
      if (!draft) setCandidates([]);
      return;
    }
    if (appliedQuery.current === q) return;
    const alreadyListed = spots.some((spot) => {
      const n = normalizeName(spot.name);
      const query = normalizeName(q);
      return n.includes(query) || query.includes(n);
    });
    if (alreadyListed) return;
    const local = matchKnownShops(q);
    if (local.length) setCandidates(local);
    if (local.length === 1 && local[0].area) {
      applyCandidate(local[0], q);
      toast.success(`已對上${AREA_LABEL[local[0].area]}`);
      return;
    }
    const timer = window.setTimeout(() => {
      if (appliedQuery.current === q) return;
      searchMut.mutate(q);
    }, 380);
    return () => window.clearTimeout(timer);
    // searchMut is stable enough; we only want to react to the typed name.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  const resolveMut = useMutation({
    mutationFn: (url: string) => resolveMapsLink({ data: { url } }),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setDraft({
        lat: res.lat,
        lng: res.lng,
        area: res.area,
        googleMapsUrl: res.googleMapsUrl,
        source: "google_url",
      });
      toast.success(`已對上${AREA_LABEL[res.area]}`);
    },
  });

  const addressMut = useMutation({
    mutationFn: (address: string) => geocodeAddress({ data: { address } }),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.error);
        setCandidates(res.candidates ?? []);
        setPickMode(true);
        return;
      }
      setCandidates(res.candidates);
      if (res.candidates.length === 1 && res.candidates[0].area) {
        applyCandidate(res.candidates[0]);
      }
    },
  });

  const addMut = useMutation({
    mutationFn: () => {
      if (!draft) throw new Error("還沒標位置");
      if (!name.trim()) throw new Error("請填店名");
      return addSpot({
        data: {
          name: name.trim(),
          area: draft.area,
          lat: draft.lat,
          lng: draft.lng,
          address: draft.address || addressInput || undefined,
          googleMapsUrl: draft.googleMapsUrl,
          dish: dish.trim() || undefined,
          note: note.trim() || undefined,
          category: "other",
          placeSource: draft.source,
          relativeNote: draft.relativeNote,
        },
      });
    },
    onSuccess: () => {
      toast.success("已收下，謝謝推薦");
      setName("");
      setDish("");
      setNote("");
      setAddressInput("");
      setMapsLink("");
      setCandidates([]);
      setDraft(null);
      setGoogleUrl(null);
      setAdvanced(false);
      setPickMode(false);
      appliedQuery.current = "";
      onCreated();
    },
    onError: (err: Error) => toast.error(err.message || "新增失敗"),
  });

  const inBoundCandidates = useMemo(
    () => candidates.filter((c) => c.inBounds && c.area),
    [candidates],
  );

  function applyCandidate(c: PlaceCandidate, query?: string) {
    if (!c.inBounds || !c.area) {
      toast.error("這筆不在三區裡。請改點地圖，或貼 Google 連結。");
      setAdvanced(true);
      return;
    }
    const shop = c.source === "known" ? findKnownShop(c.name) : null;
    setDraft({
      lat: c.lat,
      lng: c.lng,
      area: c.area,
      address: c.address,
      googleMapsUrl: c.googleMapsUrl,
      relativeNote: shop?.relativeNote,
      source: "geocode",
    });
    if (shop) {
      setName(shop.name);
      appliedQuery.current = shop.name;
      if (!dish.trim()) setDish(shop.dish);
      setAddressInput(shop.address);
    } else {
      appliedQuery.current = (query ?? name.trim()) || c.name;
      if (c.name && !name.trim()) setName(c.name);
      if (c.address) setAddressInput(c.address);
    }
  }

  function onPick(lat: number, lng: number) {
    if (!inAcceptBounds(lat, lng)) {
      toast.error("這點超出三區範圍，請點近一點。");
      return;
    }
    const area = detectArea(lat, lng);
    if (!area) {
      toast.error("請點在大學城、金雞母或大田寮的巷弄上。");
      return;
    }
    setDraft({ lat, lng, area, source: "map_tap" });
    toast.success(`已標在${AREA_LABEL[area]}`);
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (existingHits[0] && onEndorseExisting) {
          onEndorseExisting(existingHits[0]);
          setName("");
          setDish("");
          setNote("");
          setDraft(null);
          appliedQuery.current = "";
          return;
        }
        addMut.mutate();
      }}
    >
      <div className="grid gap-1.5">
        <p className="text-sm font-medium text-ink">店名</p>
        <div className="flex gap-2">
          <Input
            value={name}
            onChange={(e) => {
              appliedQuery.current = "";
              setDraft(null);
              setName(e.target.value);
            }}
            placeholder="打店名就會找，例如：香豆富"
            required
            autoComplete="off"
            enterKeyHint="search"
          />
          <Button
            type="button"
            variant="secondary"
            className="shrink-0"
            disabled={name.trim().length < 2 || searchMut.isPending}
            onClick={() => searchMut.mutate(name.trim())}
          >
            {searchMut.isPending ? <Loader2 className="animate-spin" /> : <Search />}
            找店
          </Button>
        </div>
      </div>

      {existingHits.length > 0 ? (
        <div className="rounded-lg border border-accent bg-lime/30 px-3 py-2 text-sm text-ink">
          <p className="mb-1.5 text-xs text-muted">這家已在清點，點一下就算推</p>
          <ul className="space-y-1">
            {existingHits.map((spot) => (
              <li key={spot.id}>
                <button
                  type="button"
                  className="w-full rounded-md px-2 py-1.5 text-left font-medium hover:bg-surface"
                  onClick={() => {
                    onEndorseExisting?.(spot);
                    setName("");
                    setDraft(null);
                    appliedQuery.current = "";
                  }}
                >
                  {spot.name}
                  <span className="ml-2 text-xs font-normal text-muted">{AREA_LABEL[spot.area]}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {googleUrl ? (
        <a
          href={googleUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex text-sm text-accent underline-offset-4 hover:underline"
        >
          在 Google 地圖搜尋「{name}」
        </a>
      ) : null}

      {existingHits.length === 0 && inBoundCandidates.length > 0 ? (
        <ul className="space-y-1.5">
          {inBoundCandidates.map((c) => (
            <li key={`${c.lat}-${c.lng}-${c.name}`}>
              <button
                type="button"
                onClick={() => applyCandidate(c)}
                className={cn(
                  "w-full rounded-lg border border-line bg-bg px-3 py-2 text-left text-sm",
                  draft?.lat === c.lat && draft?.lng === c.lng && "border-accent",
                )}
              >
                <span className="block font-medium text-ink">{c.name}</span>
                <span className="block text-xs text-muted">
                  {c.area ? AREA_LABEL[c.area] : "範圍外"} · {c.address}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="grid gap-1.5">
        <p className="text-sm font-medium text-ink">必吃（可空）</p>
        <Input value={dish} onChange={(e) => setDish(e.target.value)} placeholder="例如：麻辣鴨血臭豆腐" />
      </div>
      <div className="grid gap-1.5">
        <p className="text-sm font-medium text-ink">一句話（可空）</p>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="便宜、出餐快，下課很適合"
          className="min-h-16"
        />
      </div>

      {draft ? (
        <div className="rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink">
          將標在{AREA_LABEL[draft.area]}
          <p className="text-xs text-muted">{AREA_HINT[draft.area]}</p>
        </div>
      ) : (
        <p className="text-xs text-muted">打店名就會自動找位置。對上就能送出。</p>
      )}

      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between rounded-lg px-1 py-1 text-left text-sm text-muted"
        onClick={() => setAdvanced((v) => !v)}
      >
        找不到店，幫我標位置
        <ChevronDown className={cn("size-4 transition-transform", advanced && "rotate-180")} />
      </button>

      {advanced ? (
        <div className="space-y-3 rounded-xl border border-line bg-bg p-3">
          <div className="grid gap-1.5">
            <p className="text-sm font-medium text-ink">Google 地圖連結</p>
            <div className="flex gap-2">
              <Input
                value={mapsLink}
                onChange={(e) => setMapsLink(e.target.value)}
                placeholder="從 Google 地圖分享貼上"
              />
              <Button
                type="button"
                variant="secondary"
                className="shrink-0"
                disabled={mapsLink.trim().length < 8 || resolveMut.isPending}
                onClick={() => resolveMut.mutate(mapsLink.trim())}
              >
                {resolveMut.isPending ? <Loader2 className="animate-spin" /> : "讀取"}
              </Button>
            </div>
          </div>
          <div className="grid gap-1.5">
            <p className="text-sm font-medium text-ink">地址</p>
            <div className="flex gap-2">
              <Input
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="店家門牌"
              />
              <Button
                type="button"
                variant="secondary"
                className="shrink-0"
                disabled={addressInput.trim().length < 4 || addressMut.isPending}
                onClick={() => addressMut.mutate(addressInput.trim())}
              >
                對位
              </Button>
            </div>
          </div>
          <Button
            type="button"
            variant={pickMode ? "default" : "secondary"}
            className="w-full"
            onClick={() => setPickMode((v) => !v)}
          >
            <MapPin />
            {pickMode ? "收起地圖" : "在地圖上點相對位置"}
          </Button>
          {pickMode ? (
            <div className="h-56 overflow-hidden rounded-xl border border-line md:h-72">
              <FoodMap
                spots={spots}
                selectedId={null}
                onSelect={() => undefined}
                pickMode
                onPick={onPick}
                filterArea="all"
              />
            </div>
          ) : null}
          {draft ? (
            <div className="flex flex-wrap gap-1">
              {AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => setDraft({ ...draft, area })}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs",
                    draft.area === area
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-line text-muted",
                  )}
                >
                  {AREA_LABEL[area]}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <Button
        type="submit"
        className="w-full"
        disabled={
          addMut.isPending ||
          !name.trim() ||
          (!draft && !(existingHits[0] && onEndorseExisting))
        }
      >
        {addMut.isPending ? <Loader2 className="animate-spin" /> : null}
        {existingHits[0] ? "這家我推" : "送出推薦"}
      </Button>
    </form>
  );
}

import { useMutation } from "@tanstack/react-query";
import { Loader2, MapPin, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AREA_HINT,
  AREA_LABEL,
  AREAS,
  CATEGORIES,
  CATEGORY_LABEL,
  detectArea,
  inAcceptBounds,
  type Area,
  type Category,
  type PlaceCandidate,
} from "@/lib/geo";
import { addSpot, geocodeAddress, resolveMapsLink, searchPlaces } from "@/lib/spots";
import { readGoogleKey } from "@/lib/export-data";
import { cn } from "@/lib/utils";

type Draft = {
  lat: number;
  lng: number;
  area: Area;
  address?: string;
  googleMapsUrl?: string;
  source: "geocode" | "address" | "google_url" | "map_tap";
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pickMode: boolean;
  onPickModeChange: (v: boolean) => void;
  picked: { lat: number; lng: number } | null;
  onPickedConsumed: () => void;
  onCreated: () => void;
};

export function AddSpotSheet({
  open,
  onOpenChange,
  pickMode,
  onPickModeChange,
  picked,
  onPickedConsumed,
  onCreated,
}: Props) {
  const [name, setName] = useState("");
  const [dish, setDish] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState<Category>("other");
  const [relativeNote, setRelativeNote] = useState("");
  const [addressInput, setAddressInput] = useState("");
  const [mapsLink, setMapsLink] = useState("");
  const [candidates, setCandidates] = useState<PlaceCandidate[]>([]);
  const [googleUrl, setGoogleUrl] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    if (!picked) return;
    if (!inAcceptBounds(picked.lat, picked.lng)) {
      toast.error("這點超出三區範圍，請點近一點。");
      onPickedConsumed();
      return;
    }
    const area = detectArea(picked.lat, picked.lng);
    if (!area) {
      toast.error("請點在大學城、金雞母或大田寮的巷弄上。");
      onPickedConsumed();
      return;
    }
    setDraft({
      lat: picked.lat,
      lng: picked.lng,
      area,
      source: "map_tap",
    });
    onPickModeChange(false);
    onOpenChange(true);
    onPickedConsumed();
  }, [picked, onPickModeChange, onPickedConsumed, onOpenChange]);

  const searchMut = useMutation({
    mutationFn: (query: string) => {
      const googleKey = readGoogleKey();
      return searchPlaces({ data: { query, googleKey: googleKey || undefined } });
    },
    onSuccess: (res) => {
      setCandidates(res.candidates);
      setGoogleUrl(res.googleUrl);
      if (res.candidates.filter((c) => c.inBounds).length === 0) {
        toast("地圖資料庫沒找到這家店，請用 Google 連結或在地圖上點位置。");
      }
    },
    onError: () => toast.error("搜尋暫時失敗，請改貼 Google 地圖連結。"),
  });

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
      onPickModeChange(false);
      toast.success(`已對上${AREA_LABEL[res.area]}`);
    },
  });

  const addressMut = useMutation({
    mutationFn: (address: string) => geocodeAddress({ data: { address } }),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.error);
        setCandidates(res.candidates ?? []);
        return;
      }
      setCandidates(res.candidates);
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
          relativeNote: relativeNote.trim() || undefined,
          googleMapsUrl: draft.googleMapsUrl,
          dish: dish.trim() || undefined,
          note: note.trim() || undefined,
          category,
          placeSource: draft.source,
        },
      });
    },
    onSuccess: () => {
      toast.success("已加到地圖上");
      setName("");
      setDish("");
      setNote("");
      setRelativeNote("");
      setAddressInput("");
      setMapsLink("");
      setCandidates([]);
      setDraft(null);
      setGoogleUrl(null);
      onCreated();
      onOpenChange(false);
    },
    onError: (err: Error) => toast.error(err.message || "新增失敗"),
  });

  const inBoundCandidates = useMemo(
    () => candidates.filter((c) => c.inBounds && c.area),
    [candidates],
  );

  function choose(c: PlaceCandidate) {
    if (!c.inBounds || !c.area) {
      toast.error("這筆不在三區裡。請改點地圖，或貼 Google 連結。");
      return;
    }
    setDraft({
      lat: c.lat,
      lng: c.lng,
      area: c.area,
      address: c.address,
      googleMapsUrl: c.googleMapsUrl,
      source: "geocode",
    });
    if (c.address) setAddressInput(c.address);
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) onPickModeChange(false);
      }}
    >
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>推薦一家店</DrawerTitle>
          <DrawerDescription>先找店名。沒找到就貼 Google 連結，或在地圖上點位置。</DrawerDescription>
        </DrawerHeader>
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            addMut.mutate();
          }}
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-4">
            <Field label="店名">
              <div className="flex gap-2">
                <Input
                  id="shop-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：椒麻雞大王"
                  required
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
            </Field>

            {googleUrl ? (
              <a
                href={googleUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex text-sm text-accent underline-offset-4 hover:underline"
              >
                在 Google 地圖搜尋「{name}」
              </a>
            ) : (
              <p className="text-xs text-muted">輸入店名後按找店；沒找到就用下方 Google 連結或地圖點位。</p>
            )}

            {inBoundCandidates.length > 0 ? (
              <ul className="space-y-1.5">
                {inBoundCandidates.map((c) => (
                  <li key={`${c.lat}-${c.lng}-${c.name}`}>
                    <button
                      type="button"
                      onClick={() => choose(c)}
                      className={cn(
                        "w-full rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm",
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

            <Field label="Google 地圖連結">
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
            </Field>

            <Field label="地址">
              <div className="flex gap-2">
                <Input
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="店家門牌，找不到再填"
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
            </Field>

            <Button
              type="button"
              variant={pickMode ? "default" : "secondary"}
              className="w-full"
              onClick={() => {
                onPickModeChange(true);
                onOpenChange(false);
              }}
            >
              <MapPin />
              在地圖上點相對位置
            </Button>

            <Field label="相對位置說明">
              <Input
                value={relativeNote}
                onChange={(e) => setRelativeNote(e.target.value)}
                placeholder="例如：北新路 182 巷口、學府路體育館旁"
              />
            </Field>

            {draft ? (
              <div className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink">
                將標在{AREA_LABEL[draft.area]}（{draft.lat.toFixed(5)}, {draft.lng.toFixed(5)}）
                <p className="text-xs text-muted">{AREA_HINT[draft.area]}</p>
                <div className="mt-2 flex flex-wrap gap-1">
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
              </div>
            ) : (
              <p className="text-xs text-muted">還沒有座標。請找店、貼連結，或點地圖。</p>
            )}

            <Field label="分類">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs",
                      category === c
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-line text-muted",
                    )}
                  >
                    {CATEGORY_LABEL[c]}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="推薦吃什麼">
              <Input value={dish} onChange={(e) => setDish(e.target.value)} placeholder="無骨椒麻雞腿飯" />
            </Field>
            <Field label="給同學的一句話">
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="便宜、出餐快，下課很適合"
              />
            </Field>
          </div>

          <div className="border-t border-line px-5 py-3">
            <Button type="submit" className="w-full" disabled={!draft || addMut.isPending || !name.trim()}>
              {addMut.isPending ? <Loader2 className="animate-spin" /> : null}
              放到地圖上
            </Button>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <p className="text-sm font-medium text-ink">{label}</p>
      {children}
    </div>
  );
}

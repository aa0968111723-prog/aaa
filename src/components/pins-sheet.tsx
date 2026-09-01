import { Copy, FileSpreadsheet, Sparkles, Table2 } from "lucide-react";
import { useEffect, useState } from "react";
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
import { AREA_LABEL } from "@/lib/geo";
import {
  grokDrawPrompt,
  orderedSpots,
  readGoogleKey,
  spotsCsv,
  spotsTsv,
  writeGoogleKey,
} from "@/lib/export-data";
import type { FoodSpot } from "@/lib/spots";

export function PinsSheet({ spots }: { spots: FoodSpot[] }) {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState("");
  const rows = orderedSpots(spots);

  useEffect(() => {
    if (open) setKey(readGoogleKey());
  }, [open]);

  async function copy(text: string, ok: string) {
    await navigator.clipboard.writeText(text);
    toast.success(ok);
  }

  function downloadCsv() {
    const blob = new Blob([`\uFEFF${spotsCsv(spots)}`], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "美食地圖標點.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success("已下載 CSV");
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="rounded-full"
        aria-label="標點表"
        onClick={() => setOpen(true)}
      >
        <Table2 />
        <span className="hidden sm:inline">標點</span>
      </Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="h-[min(92dvh,760px)]">
          <DrawerHeader>
            <DrawerTitle>標點表 · 給生圖用</DrawerTitle>
            <DrawerDescription>複製地址與座標，貼給 Grok 畫海報。PNG／PDF 用「匯出」。</DrawerDescription>
          </DrawerHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 pb-4">
            <div className="grid gap-1.5">
              <p className="text-sm font-medium text-ink">Google Places 金鑰（選填）</p>
              <Input
                value={key}
                onChange={(e) => {
                  setKey(e.target.value);
                  writeGoogleKey(e.target.value);
                }}
                placeholder="只存在這台瀏覽器，後台找店較準"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void copy(spotsTsv(spots), "已複製標點表")}
              >
                <Copy />
                複製表格
              </Button>
              <Button variant="secondary" size="sm" onClick={downloadCsv}>
                <FileSpreadsheet />
                CSV
              </Button>
              <Button
                size="sm"
                onClick={() => void copy(grokDrawPrompt(spots), "已複製生圖說明")}
              >
                <Sparkles />
                複製生圖說明
              </Button>
            </div>
            {rows.length === 0 ? (
              <p className="py-8 text-sm text-muted">還沒有店。請夥伴填表，或在地圖上推薦。</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[36rem] text-left text-sm">
                  <thead className="bg-bg text-xs text-muted">
                    <tr>
                      <th className="px-2 py-2 font-medium">#</th>
                      <th className="px-2 py-2 font-medium">區</th>
                      <th className="px-2 py-2 font-medium">店名</th>
                      <th className="px-2 py-2 font-medium">地址</th>
                      <th className="px-2 py-2 font-medium">座標</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((s) => (
                      <tr key={s.id} className="border-t border-line">
                        <td className="px-2 py-2 font-display font-bold text-ink">{s.n}</td>
                        <td className="px-2 py-2 text-xs">{AREA_LABEL[s.area]}</td>
                        <td className="px-2 py-2 font-medium text-ink">
                          {s.name}
                          {s.dish ? <span className="block text-xs font-normal text-muted">{s.dish}</span> : null}
                        </td>
                        <td className="px-2 py-2 text-xs text-muted">{s.address || s.relativeNote || "—"}</td>
                        <td className="px-2 py-2 font-mono text-xs text-muted">
                          {s.lat.toFixed(5)}, {s.lng.toFixed(5)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

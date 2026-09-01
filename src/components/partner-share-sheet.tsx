import { Link } from "@tanstack/react-router";
import { ClipboardList, Copy, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShareQr } from "@/components/share-qr";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { partnerFormUrl, sharePartnerForm } from "@/lib/share";

export function PartnerShareSheet() {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (open) setUrl(partnerFormUrl());
  }, [open]);

  async function share() {
    const result = await sharePartnerForm(url || partnerFormUrl());
    if (result === "copied") toast.success("已複製，貼到 LINE 即可");
  }

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="rounded-full"
        aria-label="傳給夥伴"
        onClick={() => setOpen(true)}
      >
        <Share2 />
        <span className="hidden sm:inline">傳給夥伴</span>
      </Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="h-[min(88dvh,640px)]">
          <DrawerHeader>
            <DrawerTitle>傳給夥伴填表</DrawerTitle>
            <DrawerDescription>
              夥伴只會看到清點和表單，看不到後台地圖。用 LINE 或 QR 傳這個連結。
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5">
            {url ? <ShareQr url={url} /> : null}
            <div className="flex flex-col gap-2">
              <Button className="w-full" onClick={() => void share()}>
                <Copy />
                複製 LINE 文字
              </Button>
              <Button variant="secondary" className="w-full" asChild>
                <Link to="/">
                  <ClipboardList />
                  開啟表單
                </Link>
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

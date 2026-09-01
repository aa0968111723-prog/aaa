import { useEffect, useState } from "react";

export function ShareQr({ url }: { url: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void import("qrcode").then((QR) =>
      QR.toDataURL(url, {
        width: 196,
        margin: 1,
        color: { dark: "#1e4aa8", light: "#fffdf4" },
      }).then((data) => {
        if (!cancelled) setSrc(data);
      }),
    );
    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-surface p-4">
      {src ? (
        <img src={src} alt="表單 QR" width={168} height={168} className="rounded-lg" />
      ) : (
        <div className="h-40 w-40 rounded-lg bg-bg" aria-hidden />
      )}
      <p className="text-xs text-muted">掃描即可填表</p>
    </div>
  );
}

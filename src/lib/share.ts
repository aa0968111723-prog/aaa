export function partnerFormUrl() {
  if (typeof window === "undefined") return "/";
  return `${window.location.origin}/`;
}

export function partnerShareText(url: string) {
  return `幫填淡大三區美食（大學城／金雞母／大田寮）
有吃過的打勾，沒列到的打店名送出
${url}`;
}

export async function sharePartnerForm(url = partnerFormUrl()): Promise<"shared" | "copied" | "cancelled"> {
  const text = partnerShareText(url);
  try {
    if (navigator.share) {
      await navigator.share({
        title: "美食地圖製作收集",
        text,
        url,
      });
      return "shared";
    }
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") return "cancelled";
  }
  await navigator.clipboard.writeText(text);
  return "copied";
}

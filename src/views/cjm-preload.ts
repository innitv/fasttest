export const INTER_FONT_URL = "/tenants/ndflka/inter-variable.woff2";

export const SHARED_BANK_IMAGES: readonly string[] = [
  "/cjm/sbp.svg",
  "/cjm/sbp-qr-screen.png",
  "/cjm/banks/sber.svg",
  "/cjm/banks/vtb.svg",
  "/cjm/banks/tbank.svg",
  "/cjm/banks/alfa.svg",
  "/cjm/banks/ozon.svg",
  "/cjm/banks/yandex.svg",
  "/cjm/banks/wb.svg",
  "/cjm/banks/raif.svg",
];

const warmedKeys = new Set<string>();

/**
 * Прогревает динамические чанки экранов, шрифт Inter и список изображений
 * параллельно, чтобы переключение кейсов и экранов происходило без задержек.
 */
export function warmCjmAssets(
  key: string,
  images: readonly string[],
  loaders: readonly (() => Promise<unknown>)[],
): void {
  if (typeof window === "undefined" || warmedKeys.has(key)) return;
  warmedKeys.add(key);

  for (const load of loaders) {
    void load();
  }

  if (!document.querySelector(`link[rel="preload"][href="${INTER_FONT_URL}"]`)) {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "font";
    link.type = "font/woff2";
    link.crossOrigin = "anonymous";
    link.href = INTER_FONT_URL;
    document.head.appendChild(link);
  }

  for (const src of images) {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  }
}

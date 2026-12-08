import { useEffect } from "react";

/**
 * Подключает правила `@font-face` активной темы в `<head>` документа
 * и снимает узел при смене темы, чтобы описания разных подрядчиков не копились.
 */
export function useTenantFontFace(fontFaceCss: string | null): void {
  useEffect(() => {
    if (!fontFaceCss) return;
    const node = document.createElement("style");
    node.dataset.tenantFonts = "";
    node.textContent = fontFaceCss;
    document.head.appendChild(node);
    return () => {
      node.remove();
    };
  }, [fontFaceCss]);
}

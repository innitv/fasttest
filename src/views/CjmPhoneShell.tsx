import type { CSSProperties, ReactNode } from "react";

import type { DemoStage } from "./demo-flow";

interface Props {
  stage: DemoStage;
  children: ReactNode;
}

const DARK_HEADER_STAGES = new Set<DemoStage>(["splash", "bank_payment", "bank_success"]);
const DARK_FOOTER_STAGES = new Set<DemoStage>(["splash"]);

/**
 * Рамка iPhone `390×844` для веб-витрин CJM (`/cjm` и `/forma-banks`):
 * добавляет системный iOS Status Bar (44px) сверху и Home Indicator снизу,
 * чтобы экраны внутри десктопного макета не выглядели обрезанными.
 */
export function CjmPhoneShell({ stage, children }: Props) {
  const isDarkHeader = DARK_HEADER_STAGES.has(stage);
  const isDarkFooter = DARK_FOOTER_STAGES.has(stage);
  const fg = isDarkHeader ? "#FFFFFF" : "#121212";

  return (
    <div
      style={
        {
          width: 390,
          height: 844,
          borderRadius: 42,
          overflow: "hidden",
          backgroundColor: isDarkHeader ? "#005BFF" : "#F5F5F5",
          "--cjm-safe-top": "44px",
          "--cjm-safe-bottom": "22px",
        } as CSSProperties
      }
      className="relative flex flex-col shadow-xl border border-black/10"
    >
      {/* iOS Status Bar (44px, оверлей поверх фона и затемнения шторки) */}
      <div
        aria-hidden="true"
        data-testid="ios-status-bar"
        className="pointer-events-none absolute inset-x-0 top-0 z-35 flex items-center justify-between select-none"
        style={{
          height: 44,
          padding: "14px 24px 8px",
          color: fg,
        }}
      >
        <span
          style={{
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: "-0.15px",
            lineHeight: 1,
          }}
        >
          9:41
        </span>

        <div className="flex items-center" style={{ gap: 6 }}>
          {/* Signal */}
          <div className="flex items-end" style={{ gap: 2 }}>
            <span style={{ width: 3, height: 4, borderRadius: 1, backgroundColor: fg }} />
            <span style={{ width: 3, height: 6, borderRadius: 1, backgroundColor: fg }} />
            <span style={{ width: 3, height: 8, borderRadius: 1, backgroundColor: fg }} />
            <span style={{ width: 3, height: 10, borderRadius: 1, backgroundColor: fg }} />
          </div>

          {/* Wi-Fi */}
          <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
            <path
              d="M7.5 2.2C10.05 2.2 12.35 3.22 14.03 4.88L15 3.85C13.06 1.94 10.42 0.75 7.5 0.75C4.58 0.75 1.94 1.94 0 3.85L0.97 4.88C2.65 3.22 4.95 2.2 7.5 2.2ZM7.5 5.3C9.22 5.3 10.78 5.99 11.92 7.1L12.89 6.08C11.49 4.71 9.59 3.85 7.5 3.85C5.41 3.85 3.51 4.71 2.11 6.08L3.08 7.1C4.22 5.99 5.78 5.3 7.5 5.3ZM7.5 8.4C8.38 8.4 9.18 8.75 9.77 9.33L7.5 11L5.23 9.33C5.82 8.75 6.62 8.4 7.5 8.4Z"
              fill={fg}
            />
          </svg>

          {/* Battery */}
          <div className="flex items-center" style={{ gap: 2 }}>
            <div
              className="relative"
              style={{
                width: 22,
                height: 11,
                borderRadius: 3,
                border: isDarkHeader
                  ? "1px solid rgba(255, 255, 255, 0.45)"
                  : "1px solid rgba(18, 18, 18, 0.4)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 1,
                  top: 1,
                  width: 18,
                  height: 7,
                  borderRadius: 1.5,
                  backgroundColor: fg,
                }}
              />
            </div>
            <span
              style={{
                width: 1.5,
                height: 4,
                borderRadius: 1,
                backgroundColor: isDarkHeader
                  ? "rgba(255, 255, 255, 0.5)"
                  : "rgba(18, 18, 18, 0.45)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Содержимое экрана */}
      <div className="relative flex-1 min-h-0 w-full">{children}</div>

      {/* iOS Home Indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-50 flex items-center justify-center"
        style={{ height: 22 }}
      >
        <span
          style={{
            width: 134,
            height: 5,
            borderRadius: 3,
            backgroundColor: isDarkFooter
              ? "rgba(255, 255, 255, 0.85)"
              : "rgba(18, 18, 18, 0.85)",
          }}
        />
      </div>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";

import { buildTheme, type BuiltTheme } from "@demo/theme/build-theme";
import { loadTenant } from "@demo/theme/tenant-loader";
import { OZON_METHOD_ID, type TenantConfig } from "@demo/theme/tenant.schema";
import { useTenantFontFace } from "@demo/theme/useTenantFontFace";
import { CjmPhoneShell } from "./CjmPhoneShell";
import type { DemoStage } from "./demo-flow";
import { FormaStageContext } from "./FormaStageContext";
import type { ForcedState } from "./screen-props";
import { ScreenHost } from "./ScreenHost";

type SheetMode = 1 | 2;

interface ModeMeta {
  id: SheetMode;
  name: string;
  label: string;
  description: string;
}

interface StagePreset {
  label: string;
  stage: DemoStage;
  forced: ForcedState;
  sheet: boolean;
  mode?: SheetMode;
}

const SHEET_MODES: ModeMeta[] = [
  {
    id: 1,
    name: "1. Компактная шторка (экран 02)",
    label: "СБП + Оплата в приложении банка + Другие способы оплаты",
    description: "Компактный выбор с кнопкой «Другие способы оплаты» (Figma 192:12528)",
  },
  {
    id: 2,
    name: "2. Расширенная шторка (экран 03)",
    label: "СБП, Оплата в приложении банка, карты, Я.Пэй, Сплит, Долями",
    description: "Полный список способов оплаты после раскрытия (Figma 192:12688)",
  },
];

const STAGE_PRESETS: StagePreset[] = [
  { label: "Карточка заказа", stage: "contractor", forced: null, sheet: false },
  { label: "Шторка (компакт)", stage: "contractor", forced: null, sheet: true, mode: 1 },
  { label: "Шторка (все способы)", stage: "contractor", forced: null, sheet: true, mode: 2 },
  { label: "Выберите банк", stage: "bank_select", forced: null, sheet: false },
  { label: "Оплата по номеру", stage: "ozon_rail", forced: null, sheet: false },
  { label: "Пуш поверх экрана", stage: "push", forced: "cta_sent", sheet: false },
  { label: "Splash Ozon Банка", stage: "splash", forced: null, sheet: false },
  { label: "Ozon Банк · Оплата", stage: "bank_payment", forced: null, sheet: false },
  { label: "Ozon Банк · Успех", stage: "bank_success", forced: null, sheet: false },
  { label: "Успех в НДФЛке", stage: "paid", forced: null, sheet: false },
];

const PRELOAD_IMAGES = [
  "/cjm/method-phone-white.svg",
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

const NDFLKA_FONT_URL = "/tenants/ndflka/inter-variable.woff2";

let assetsWarmed = false;

/**
 * Прогревает чанки экранов НДФЛки, шрифт Inter и иконки банков параллельно.
 */
function warmNdflkaAssets(): void {
  if (assetsWarmed || typeof window === "undefined") return;
  assetsWarmed = true;

  void import("./OrderTrackerScreen");
  void import("./FormaBanksScreen");
  void import("./FormaPhoneScreen");
  void import("./FormaPollingScreen");

  if (!document.querySelector(`link[rel="preload"][href="${NDFLKA_FONT_URL}"]`)) {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "font";
    link.type = "font/woff2";
    link.crossOrigin = "anonymous";
    link.href = NDFLKA_FONT_URL;
    document.head.appendChild(link);
  }

  for (const src of PRELOAD_IMAGES) {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  }
}

function buildNdflkaBanksTheme(base: TenantConfig): BuiltTheme {
  const clone: TenantConfig = structuredClone(base);
  clone.payment_list.methods = clone.payment_list.methods.map((m) =>
    m.id === OZON_METHOD_ID
      ? {
          ...m,
          label: "Оплата\nв приложении банка",
          caption: null,
          logo_src: "/cjm/method-phone-white.svg",
          logo_src_extra: [],
        }
      : m,
  );
  return buildTheme(clone);
}

export function NdflkaBanksCjmApp() {
  const [baseTenant, setBaseTenant] = useState<TenantConfig | null>(null);
  const [sheetMode, setSheetMode] = useState<SheetMode>(1);
  const [initialStage, setInitialStage] = useState<DemoStage | null>(null);
  const [forcedState, setForcedState] = useState<ForcedState>(null);
  const [liveStage, setLiveStage] = useState<DemoStage>("contractor");
  const [instanceKey, setInstanceKey] = useState(0);
  const [sheetSignal, setSheetSignal] = useState(0);

  useEffect(() => {
    warmNdflkaAssets();
    let cancelled = false;
    loadTenant("?tenant=ndflka").then((loaded) => {
      if (!cancelled) setBaseTenant(loaded.theme.tenant);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const builtTheme = useMemo<BuiltTheme | null>(() => {
    if (!baseTenant) return null;
    return buildNdflkaBanksTheme(baseTenant);
  }, [baseTenant]);

  useTenantFontFace(builtTheme?.fontFaceCss ?? null);

  const applyPreset = useCallback(
    (
      nextStage: DemoStage | null,
      nextForced: ForcedState,
      openSheet = false,
      mode?: SheetMode,
    ) => {
      if (mode) setSheetMode(mode);
      setInitialStage(nextStage);
      setForcedState(nextForced);
      setInstanceKey((k) => k + 1);
      if (openSheet) {
        setSheetSignal((s) => s + 1);
      }
    },
    [],
  );

  const selectMode = useCallback(
    (nextMode: SheetMode) => {
      setSheetMode(nextMode);
      if (liveStage !== "contractor") {
        setInitialStage(null);
        setForcedState(null);
        setInstanceKey((k) => k + 1);
      }
      setSheetSignal((s) => s + 1);
    },
    [liveStage],
  );

  const formaStageValue = useMemo(
    () => ({
      stageId: sheetMode,
      isRepeatVisit: false,
      onSelectStage: () => {},
      onToggleRepeat: () => {},
      onReset: () => applyPreset(null, null, false),
      openPaymentSheetSignal: sheetSignal,
      showMobileMenu: false,
    }),
    [applyPreset, sheetMode, sheetSignal],
  );

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#EFEFF2",
        color: "#121212",
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
      className="flex flex-col"
    >
      {/* Верхняя панель */}
      <header className="w-full px-4 py-3 bg-[#15191E] text-white border-b border-white/10">
        <div className="max-w-[1160px] mx-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-[13px] font-bold tracking-tight px-2.5 py-0.5 rounded-[8px] bg-[#7248DA] text-white">
                НДФЛка · ОПЛАТА И БАНКИ
              </span>
              <span className="text-[13px] text-white/75">
                Кликабельный CJM заказа №3104417 с выбором банка и оплатой по СБП / Ozon Банк
              </span>
            </div>
            <button
              type="button"
              onClick={() => applyPreset(null, null, false, 1)}
              className="px-3 py-1.5 rounded-[10px] bg-white/10 hover:bg-white/20 text-[12px] font-medium text-white cursor-pointer"
            >
              Сбросить сценарий
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {SHEET_MODES.map((m) => {
              const active = m.id === sheetMode;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => selectMode(m.id)}
                  className={`px-4 py-2 rounded-[10px] text-[13px] font-semibold cursor-pointer ${
                    active
                      ? "bg-[#7248DA] text-white"
                      : "bg-white/10 text-white/85 hover:bg-white/15"
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Рабочая область */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[410px_1fr] gap-8 items-start">
        <div className="flex justify-center">
          <CjmPhoneShell stage={liveStage}>
            {builtTheme ? (
              <FormaStageContext.Provider value={formaStageValue}>
                <ScreenHost
                  key={instanceKey}
                  theme={builtTheme}
                  forcedState={forcedState}
                  showHandoff={false}
                  initialStage={initialStage}
                  onStageChange={setLiveStage}
                  bankSelectFirst
                />
              </FormaStageContext.Provider>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-[13px] text-[#6E6E73]">
                Загрузка…
              </div>
            )}
          </CjmPhoneShell>
        </div>

        <aside className="flex flex-col gap-5">
          {/* Переключатель видов шторки оплаты */}
          <div className="p-6 rounded-[20px] bg-white border border-black/10 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EFEFF2] text-[#6E6E73]">
                НДФЛка · Заказ №3104417
              </span>
              <span className="text-[13px] font-medium text-[#6E6E73]">
                Стадия: <strong className="text-[#121212]">{liveStage}</strong>
              </span>
            </div>
            <div>
              <h1 className="text-[20px] font-bold tracking-tight text-[#121212] m-0">
                Способы оплаты в шторке (Figma 199:14180)
              </h1>
              <p className="text-[14px] text-[#6E6E73] mt-1 mb-0">
                Нажмите «Оплата в приложении банка» для выбора банка: Ozon Банк ведёт в
                подтверждение по номеру, остальные банки — на экран СБП по QR.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {SHEET_MODES.map((m) => {
                const active = m.id === sheetMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`ndflka-mode-${m.id}`}
                    onClick={() => selectMode(m.id)}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-[14px] text-left cursor-pointer border ${
                      active
                        ? "border-[#7248DA] bg-[#7248DA]/5"
                        : "border-black/10 bg-[#F9F9FB] hover:bg-[#EFEFF2]"
                    }`}
                  >
                    <div
                      className="shrink-0 flex items-center justify-center rounded-[10px]"
                      style={{ width: 38, height: 38, backgroundColor: "#4E28AE" }}
                    >
                      <img
                        src="/cjm/method-phone-white.svg"
                        alt=""
                        width={22}
                        height={22}
                        style={{ width: 22, height: 22 }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-bold text-[#121212]">{m.name}</div>
                      <div className="text-[13px] text-[#6E6E73] mt-0.5 truncate">{m.label}</div>
                    </div>
                    {active && (
                      <span className="text-[12px] font-bold text-[#7248DA] shrink-0">
                        Активен
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Быстрый переход по стадиям */}
          <div className="p-6 rounded-[20px] bg-white border border-black/10 flex flex-col gap-3">
            <h2 className="text-[16px] font-bold text-[#121212] m-0">
              Быстрый переход по экранам сценария
            </h2>
            <div className="flex flex-wrap gap-2">
              {STAGE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.stage, p.forced, p.sheet, p.mode)}
                  className="px-3.5 py-2 rounded-[12px] bg-[#EFEFF2] hover:bg-[#E5E5EA] text-[13px] font-semibold text-[#121212] cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

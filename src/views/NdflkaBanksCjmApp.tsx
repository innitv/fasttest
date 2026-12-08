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

type CategoryId = "app" | "phone" | "other";
type SheetMode = 1 | 2;

interface SheetVariant {
  id: string;
  name: string;
  label: string;
  caption: string | null;
  logoSrc: string;
  logoExtra: string[];
}

interface CategoryMeta {
  id: CategoryId;
  label: string;
  description: string;
  variants: SheetVariant[];
}

interface StagePreset {
  label: string;
  stage: DemoStage;
  forced: ForcedState;
  sheet: boolean;
  mode?: SheetMode;
}

const THREE_BANKS_EXTRA = ["/cjm/banks/vtb.svg", "/cjm/banks/tbank.svg"];

const CATEGORIES: CategoryMeta[] = [
  {
    id: "app",
    label: "Оплата в приложении банка",
    description: "Варианты кнопки оплаты через приложение банка (Figma 191:143)",
    variants: [
      {
        id: "app-phone-plain",
        name: "1. Иконка телефона · Без А3 пей",
        label: "Оплата\nв приложении банка",
        caption: null,
        logoSrc: "/cjm/method-phone-white.svg",
        logoExtra: [],
      },
      {
        id: "app-phone-a3",
        name: "2. Иконка телефона · с А3 пей",
        label: "Оплата в приложении\nбанка с А3 пей",
        caption: null,
        logoSrc: "/cjm/method-phone-white.svg",
        logoExtra: [],
      },
      {
        id: "app-banks-plain",
        name: "3. Иконки банков · Без А3 пей",
        label: "Оплата\nв приложении банка",
        caption: "",
        logoSrc: "/cjm/banks/sber.svg",
        logoExtra: THREE_BANKS_EXTRA,
      },
      {
        id: "app-banks-a3",
        name: "4. Иконки банков · с А3 пей",
        label: "Оплата в приложении\nбанка с А3 пей",
        caption: "",
        logoSrc: "/cjm/banks/sber.svg",
        logoExtra: THREE_BANKS_EXTRA,
      },
    ],
  },
  {
    id: "phone",
    label: "Оплата по номеру",
    description: "Варианты кнопки оплаты по номеру телефона (Figma 191:144)",
    variants: [
      {
        id: "phone-icon-plain",
        name: "1. Иконка телефона · Без А3 пей",
        label: "Оплата по номеру\nтелефона",
        caption: null,
        logoSrc: "/cjm/method-phone-white.svg",
        logoExtra: [],
      },
      {
        id: "phone-icon-a3",
        name: "2. Иконка телефона · с А3 пей",
        label: "Оплата по номеру\nтелефона с А3 пей",
        caption: null,
        logoSrc: "/cjm/method-phone-white.svg",
        logoExtra: [],
      },
      {
        id: "phone-banks-plain",
        name: "3. Иконки банков · Без А3 пей",
        label: "Оплата по номеру\nтелефона",
        caption: null,
        logoSrc: "/cjm/banks/sber.svg",
        logoExtra: THREE_BANKS_EXTRA,
      },
      {
        id: "phone-banks-a3",
        name: "4. Иконки банков · с А3 пей",
        label: "Оплата по номеру\nтелефона с А3 пей",
        caption: null,
        logoSrc: "/cjm/banks/sber.svg",
        logoExtra: THREE_BANKS_EXTRA,
      },
    ],
  },
  {
    id: "other",
    label: "Другое",
    description: "Текст слева, иконки банков справа перед стрелкой (Figma 191:1453)",
    variants: [
      {
        id: "other-through",
        name: "1. Оплатить через",
        label: "Оплатить через",
        caption: "__icons_right__",
        logoSrc: "/cjm/banks/sber.svg",
        logoExtra: THREE_BANKS_EXTRA,
      },
      {
        id: "other-a3",
        name: "2. Оплатить через А3 пей",
        label: "Оплатить через А3 пей",
        caption: "__icons_right__",
        logoSrc: "/cjm/banks/sber.svg",
        logoExtra: THREE_BANKS_EXTRA,
      },
      {
        id: "other-app",
        name: "3. Оплатить в приложении банка",
        label: "Оплатить\nв приложении банка",
        caption: "__icons_right__",
        logoSrc: "/cjm/banks/sber.svg",
        logoExtra: THREE_BANKS_EXTRA,
      },
      {
        id: "other-app-a3",
        name: "4. Оплатить в приложении банка с А3 пей",
        label: "Оплатить в приложении\nбанка с А3 пей",
        caption: "__icons_right__",
        logoSrc: "/cjm/banks/sber.svg",
        logoExtra: THREE_BANKS_EXTRA,
      },
    ],
  },
];

const STAGE_PRESETS: StagePreset[] = [
  { label: "Карточка заказа", stage: "contractor", forced: null, sheet: false },
  { label: "Шторка (компакт)", stage: "contractor", forced: null, sheet: true, mode: 1 },
  { label: "Шторка (все способы)", stage: "contractor", forced: null, sheet: true, mode: 2 },
  { label: "Выберите банк", stage: "bank_select", forced: null, sheet: false },
  { label: "Подтверждение + пуш", stage: "push", forced: "cta_sent", sheet: false },
  { label: "Splash Ozon Банка", stage: "splash", forced: null, sheet: false },
  { label: "Ozon Банк · Оплата", stage: "bank_payment", forced: null, sheet: false },
  { label: "Ozon Банк · Успех", stage: "bank_success", forced: null, sheet: false },
  { label: "Успех в НДФЛке", stage: "paid", forced: null, sheet: false },
];

const PRELOAD_IMAGES = [
  "/cjm/method-phone-white.svg",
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

const NDFLKA_FONT_URL = "/tenants/ndflka/inter-variable.woff2";

let assetsWarmed = false;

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

function applyVariantToNdflka(base: TenantConfig, variant: SheetVariant): TenantConfig {
  const clone: TenantConfig = structuredClone(base);
  clone.payment_list.methods = clone.payment_list.methods.map((m) => {
    if (m.id === "sbp") {
      return {
        ...m,
        label: "СБП",
        logo_src: "/cjm/sbp.svg",
      };
    }
    if (m.id === OZON_METHOD_ID) {
      return {
        ...m,
        label: variant.label,
        caption: variant.caption,
        logo_src: variant.logoSrc,
        logo_src_extra: variant.logoExtra,
      };
    }
    return m;
  });
  return clone;
}

export function NdflkaBanksCjmApp() {
  const [baseTenant, setBaseTenant] = useState<TenantConfig | null>(null);
  const [categoryId, setCategoryId] = useState<CategoryId>("app");
  const [variantId, setVariantId] = useState<string>(CATEGORIES[0].variants[0].id);
  const [sheetMode, setSheetMode] = useState<SheetMode>(2);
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

  const themesByVariantId = useMemo<Record<string, BuiltTheme>>(() => {
    if (!baseTenant) return {};
    const map: Record<string, BuiltTheme> = {};
    for (const cat of CATEGORIES) {
      for (const variant of cat.variants) {
        map[variant.id] = buildTheme(applyVariantToNdflka(baseTenant, variant));
      }
    }
    return map;
  }, [baseTenant]);

  const category = CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];
  const activeVariant =
    category.variants.find((v) => v.id === variantId) ?? category.variants[0];
  const activeTheme = themesByVariantId[activeVariant.id] ?? null;

  useTenantFontFace(activeTheme?.fontFaceCss ?? null);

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

  const selectCategory = useCallback(
    (nextId: CategoryId) => {
      const nextCat = CATEGORIES.find((c) => c.id === nextId) ?? CATEGORIES[0];
      setCategoryId(nextId);
      setVariantId(nextCat.variants[0].id);
      if (liveStage !== "contractor") {
        setInitialStage(null);
        setForcedState(null);
        setInstanceKey((k) => k + 1);
      }
    },
    [liveStage],
  );

  const selectVariant = useCallback(
    (nextVariantId: string) => {
      setVariantId(nextVariantId);
      if (liveStage !== "contractor") {
        setInitialStage(null);
        setForcedState(null);
        setInstanceKey((k) => k + 1);
      }
    },
    [liveStage],
  );

  const formaStageValue = useMemo(
    () => ({
      stageId: sheetMode,
      isRepeatVisit: false,
      onSelectStage: () => {},
      onToggleRepeat: () => {},
      onReset: () => applyPreset(null, null, false, 2),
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
      {/* Верхняя панель с 3 категориями */}
      <header className="w-full px-4 py-3 bg-[#15191E] text-white border-b border-white/10">
        <div className="max-w-[1160px] mx-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-[13px] font-bold tracking-tight px-2.5 py-0.5 rounded-[8px] bg-[#7248DA] text-white">
                НДФЛка · ОПЛАТА И БАНКИ
              </span>
              <span className="text-[13px] text-white/75">
                Кликабельный CJM заказа №3104417 с выбором банка и вариантами кнопки оплаты
              </span>
            </div>
            <button
              type="button"
              onClick={() => applyPreset(null, null, false, 2)}
              className="px-3 py-1.5 rounded-[10px] bg-white/10 hover:bg-white/20 text-[12px] font-medium text-white cursor-pointer"
            >
              Сбросить сценарий
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = cat.id === categoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat.id)}
                  className={`px-4 py-2 rounded-[10px] text-[13px] font-semibold cursor-pointer ${
                    active
                      ? "bg-[#7248DA] text-white"
                      : "bg-white/10 text-white/85 hover:bg-white/15"
                  }`}
                >
                  {cat.label} ({cat.variants.length})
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
            {activeTheme ? (
              <FormaStageContext.Provider value={formaStageValue}>
                <ScreenHost
                  key={instanceKey}
                  theme={activeTheme}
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
          {/* Карточка вариантов для выбранной категории */}
          <div className="p-6 rounded-[20px] bg-white border border-black/10 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EFEFF2] text-[#6E6E73]">
                {category.label}
              </span>
              <span className="text-[13px] font-medium text-[#6E6E73]">
                Стадия: <strong className="text-[#121212]">{liveStage}</strong>
              </span>
            </div>
            <div>
              <h1 className="text-[20px] font-bold tracking-tight text-[#121212] m-0">
                {category.label}
              </h1>
              <p className="text-[14px] text-[#6E6E73] mt-1 mb-0">{category.description}</p>
            </div>

            <div className="flex flex-col gap-2.5">
              {category.variants.map((v) => {
                const active = v.id === activeVariant.id;
                const icons = [v.logoSrc, ...v.logoExtra];
                return (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`variant-${v.id}`}
                    onClick={() => selectVariant(v.id)}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-[14px] text-left cursor-pointer border ${
                      active
                        ? "border-[#7248DA] bg-[#7248DA]/5"
                        : "border-black/10 bg-[#F9F9FB] hover:bg-[#EFEFF2]"
                    }`}
                  >
                    <div
                      className="shrink-0 flex items-center justify-center gap-1 rounded-[10px] px-2"
                      style={{ minWidth: 38, height: 38, backgroundColor: "#4E28AE" }}
                    >
                      {icons.map((src) => (
                        <img
                          key={src}
                          src={src}
                          alt=""
                          width={18}
                          height={18}
                          style={{ width: 18, height: 18 }}
                        />
                      ))}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-bold text-[#121212]">{v.name}</div>
                      <div className="text-[13px] text-[#6E6E73] mt-0.5 truncate">
                        {v.label.replace(/\n/g, " ")}
                      </div>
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

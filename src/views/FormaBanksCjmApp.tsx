import { useCallback, useEffect, useMemo, useState } from "react";

import { buildTheme, type BuiltTheme } from "@demo/theme/build-theme";
import { loadTenant } from "@demo/theme/tenant-loader";
import { OZON_METHOD_ID, type TenantConfig } from "@demo/theme/tenant.schema";
import { useTenantFontFace } from "@demo/theme/useTenantFontFace";
import type { DemoStage } from "./demo-flow";
import { CjmPhoneShell } from "./CjmPhoneShell";
import { FormaStageContext } from "./FormaStageContext";
import type { ForcedState } from "./screen-props";
import { ScreenHost } from "./ScreenHost";

type CategoryId = "app" | "phone" | "other";

interface SheetVariant {
  id: string;
  name: string;
  label: string;
  caption: string;
  logoSrc: string;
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
}

const CATEGORIES: CategoryMeta[] = [
  {
    id: "app",
    label: "Оплата через приложение",
    description: "Варианты формулировки и иконки для оплаты через приложение банка (Figma 192:6663)",
    variants: [
      {
        id: "app-phone-nocard",
        name: "1. Иконка телефона · Без карты",
        label: "Оплата в приложении банка",
        caption: "По номеру телефона · без ввода карты",
        logoSrc: "/cjm/method-phone.svg",
      },
      {
        id: "app-phone-banks",
        name: "2. Иконка телефона · Список банков",
        label: "Оплата в приложении банка",
        caption: "Сбер, Т-Банк, Ozon и др.",
        logoSrc: "/cjm/method-phone.svg",
      },
      {
        id: "app-phone-a3",
        name: "3. Иконка телефона · с А3 пей",
        label: "Оплата в приложении\nбанка с А3 пей",
        caption: "По номеру телефона · без ввода карты",
        logoSrc: "/cjm/method-phone.svg",
      },
      {
        id: "app-multi-plain",
        name: "4. Мультибанк-иконка · Без А3 пей",
        label: "Оплата в приложении банка",
        caption: "По номеру телефона · без ввода карты",
        logoSrc: "/cjm/method-multibank.svg",
      },
      {
        id: "app-multi-a3",
        name: "5. Мультибанк-иконка · с А3 пей",
        label: "Оплата в приложении\nбанка с А3 пей",
        caption: "По номеру телефона · без ввода карты",
        logoSrc: "/cjm/method-multibank.svg",
      },
    ],
  },
  {
    id: "phone",
    label: "Оплата по телефону",
    description: "Варианты акцента на оплате по номеру телефона (Figma 192:7528)",
    variants: [
      {
        id: "phone-icon-plain",
        name: "1. Иконка телефона · Без А3 пей",
        label: "Оплата по номеру телефона",
        caption: "В приложении банка",
        logoSrc: "/cjm/method-phone.svg",
      },
      {
        id: "phone-icon-a3",
        name: "2. Иконка телефона · с А3 пей",
        label: "Оплата по номеру\nтелефона с А3 пей",
        caption: "В приложении банка",
        logoSrc: "/cjm/method-phone.svg",
      },
      {
        id: "phone-multi-plain",
        name: "3. Мультибанк-иконка · Без А3 пей",
        label: "Оплата по номеру телефона",
        caption: "В приложении банка",
        logoSrc: "/cjm/method-multibank.svg",
      },
      {
        id: "phone-multi-a3",
        name: "4. Мультибанк-иконка · с А3 пей",
        label: "Оплата по номеру\nтелефона с А3 пей",
        caption: "В приложении банка",
        logoSrc: "/cjm/method-multibank.svg",
      },
    ],
  },
  {
    id: "other",
    label: "Другое",
    description: "Прямое брендирование метода A3 Пей (Figma 192:8199)",
    variants: [
      {
        id: "other-a3pay",
        name: "1. Оплатить через А3 Пей",
        label: "Оплатить через А3 Пей",
        caption: "В приложении банка",
        logoSrc: "/cjm/method-a3pay.svg",
      },
    ],
  },
];

const STAGE_PRESETS: StagePreset[] = [
  { label: "Чекаут", stage: "contractor", forced: null, sheet: false },
  { label: "Шторка способа оплаты", stage: "contractor", forced: null, sheet: true },
  { label: "Выберите банк", stage: "bank_select", forced: null, sheet: false },
  { label: "Оплата по номеру", stage: "ozon_rail", forced: null, sheet: false },
  { label: "Пуш поверх экрана", stage: "push", forced: "cta_sent", sheet: false },
  { label: "Ozon Банк · Оплата", stage: "bank_payment", forced: null, sheet: false },
  { label: "Ozon Банк · Успех", stage: "bank_success", forced: null, sheet: false },
  { label: "Успех в FORMA", stage: "paid", forced: null, sheet: false },
];

const PRELOAD_IMAGES = [
  "/cjm/method-phone.svg",
  "/cjm/method-multibank.svg",
  "/cjm/method-a3pay.svg",
  "/cjm/sbp.svg",
  "/cjm/card.svg",
  "/cjm/nike-air-max.png",
  "/cjm/hoodie-heavyweight.png",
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

const FORMA_FONT_URL = "/tenants/ndflka/inter-variable.woff2";

let assetsWarmed = false;

/**
 * Прогревает чанки экранов, шрифт Inter и все SVG/PNG-иконки параллельно,
 * чтобы переключение кейсов и переходы по экранам происходили без задержек.
 */
function warmFormaBanksAssets(): void {
  if (assetsWarmed || typeof window === "undefined") return;
  assetsWarmed = true;

  void import("./FormaCheckoutScreen");
  void import("./FormaBanksScreen");
  void import("./FormaPhoneScreen");
  void import("./FormaPollingScreen");

  if (!document.querySelector(`link[rel="preload"][href="${FORMA_FONT_URL}"]`)) {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "font";
    link.type = "font/woff2";
    link.crossOrigin = "anonymous";
    link.href = FORMA_FONT_URL;
    document.head.appendChild(link);
  }

  for (const src of PRELOAD_IMAGES) {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
  }
}

function applyVariantToTenant(base: TenantConfig, variant: SheetVariant): TenantConfig {
  const clone: TenantConfig = structuredClone(base);
  clone.payment_list.default_selected = OZON_METHOD_ID;

  const sbpMethod = clone.payment_list.methods.find((m) => m.id === "sbp");
  const cardMethod = clone.payment_list.methods.find((m) => m.id === "card");
  const ozonMethod = clone.payment_list.methods.find((m) => m.id === OZON_METHOD_ID);

  const orderedMethods = [];
  if (ozonMethod) {
    orderedMethods.push({
      ...ozonMethod,
      label: variant.label,
      caption: variant.caption,
      logo_src: variant.logoSrc,
    });
  }
  if (sbpMethod) {
    orderedMethods.push({
      ...sbpMethod,
      label: "СБП · Система быстрых платежей",
      caption: "По QR-коду в приложении банка",
    });
  }
  if (cardMethod) {
    orderedMethods.push({
      ...cardMethod,
      label: "Банковская карта",
      caption: "Visa, Mastercard, МИР",
    });
  }

  clone.payment_list.methods = orderedMethods;
  return clone;
}

export function FormaBanksCjmApp() {
  const [baseTenant, setBaseTenant] = useState<TenantConfig | null>(null);
  const [categoryId, setCategoryId] = useState<CategoryId>("app");
  const [variantId, setVariantId] = useState<string>(CATEGORIES[0].variants[0].id);
  const [initialStage, setInitialStage] = useState<DemoStage | null>(null);
  const [forcedState, setForcedState] = useState<ForcedState>(null);
  const [liveStage, setLiveStage] = useState<DemoStage>("contractor");
  const [instanceKey, setInstanceKey] = useState(0);
  const [sheetSignal, setSheetSignal] = useState(0);

  useEffect(() => {
    warmFormaBanksAssets();
    let cancelled = false;
    loadTenant("?tenant=forma").then((loaded) => {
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
        map[variant.id] = buildTheme(applyVariantToTenant(baseTenant, variant));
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
    (nextStage: DemoStage | null, nextForced: ForcedState, openSheet = false) => {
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
      setSheetSignal((s) => s + 1);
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
      setSheetSignal((s) => s + 1);
    },
    [liveStage],
  );

  const formaStageValue = useMemo(
    () => ({
      stageId: 1 as const,
      isRepeatVisit: false,
      onSelectStage: () => {},
      onToggleRepeat: () => {},
      onReset: () => applyPreset(null, null, false),
      openPaymentSheetSignal: sheetSignal,
      showMobileMenu: false,
    }),
    [applyPreset, sheetSignal],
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
              <span className="text-[13px] font-bold tracking-tight px-2.5 py-0.5 rounded-[8px] bg-white text-[#121212]">
                FORMA · БОТОМ-ШИТЫ И БАНКИ
              </span>
              <span className="text-[13px] text-white/75">
                Кликабельный CJM с выбором банка и вариантами способа оплаты
              </span>
            </div>
            <button
              type="button"
              onClick={() => applyPreset(null, null, false)}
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
                      ? "bg-[#005BFF] text-white"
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

      {/* Рабочая область: слева телефон, справа кнопки-кейсы */}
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
          {/* Карточка вариантов ботом-шита для выбранной вкладки */}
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
                return (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`variant-${v.id}`}
                    onClick={() => selectVariant(v.id)}
                    className={`w-full flex items-center gap-3 p-3.5 rounded-[14px] text-left cursor-pointer border ${
                      active
                        ? "border-[#005BFF] bg-[#005BFF]/5"
                        : "border-black/10 bg-[#F9F9FB] hover:bg-[#EFEFF2]"
                    }`}
                  >
                    <img
                      src={v.logoSrc}
                      alt=""
                      width={38}
                      height={38}
                      decoding="async"
                      style={{ width: 38, height: 38, flexShrink: 0 }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-bold text-[#121212]">{v.name}</div>
                      <div className="text-[13px] text-[#121212] mt-0.5 truncate">
                        {v.label} · <span className="text-[#6E6E73]">{v.caption}</span>
                      </div>
                    </div>
                    {active && (
                      <span className="text-[12px] font-bold text-[#005BFF] shrink-0">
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
                  onClick={() => applyPreset(p.stage, p.forced, p.sheet)}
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

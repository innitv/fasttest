import { useEffect, useMemo, useState } from "react";

import { buildTheme, type BuiltTheme } from "@demo/theme/build-theme";
import { loadTenant } from "@demo/theme/tenant-loader";
import type { TenantConfig } from "@demo/theme/tenant.schema";
import { useTenantFontFace } from "@demo/theme/useTenantFontFace";
import type { DemoStage } from "./demo-flow";
import type { ForcedState } from "./screen-props";
import { ScreenHost } from "./ScreenHost";

type StageId = 1 | 2 | 3 | 4 | 5;

interface StageMeta {
  id: StageId;
  short: string;
  title: string;
  metric: string;
  hypothesis: string;
  trap: string;
}

const STAGES: StageMeta[] = [
  {
    id: 1,
    short: "Этап 1 · Якорь",
    title: "Пилот с банком-якорем (Ozon Банк)",
    metric: "Share Shift внутри сегмента клиентов Ozon Банка",
    hypothesis:
      "Готовы ли клиенты Ozon Банка платить через A3 Pay в 2 клика вместо СБП и карты?",
    trap: "Ошибка «неправильного знаменателя»: нельзя делить на всех покупателей (4% «любимый» банк у Ozon против 57% у Топ-4).",
  },
  {
    id: 2,
    short: "Этап 2 · Ценность",
    title: "Тест чистой ценности (без имени банка)",
    metric: "CTR метода от всех покупателей магазина",
    hypothesis:
      "Выберут ли метод ради удобства «по телефону в 1 клик без карты», даже без логотипа банка?",
    trap: "Страх перед незнакомым методом снимается спокойным копирайтом доверия и переходом по пушу.",
  },
  {
    id: 3,
    short: "Этап 3 · Лист ожидания",
    title: "Замер спроса на неподключённые банки",
    metric: "Intent Data (число кликов по банкам «Скоро»)",
    hypothesis:
      "Сколько трафика и выручки теряем из-за нехватки Сбера, Т-Банка, ВТБ и Альфы?",
    trap: "«Разочарованный трафик»: ограничиваем тест 1–2 неделями и даём мгновенный fallback на Ozon Банк или СБП.",
  },
  {
    id: 4,
    short: "Этап 4 · Промо",
    title: "Финансовый стимул и проверка Retention",
    metric: "Adoption (1-я оплата) + Retention (2–3 визит без скидки)",
    hypothesis:
      "Сколько стоит преодоление привычки СБП/карты за счёт части экономии на комиссии?",
    trap: "«Промо-игла»: успех меряем не первой скидкой, а повторной оплатой без бейджа (переключите ниже на 2-й визит).",
  },
  {
    id: 5,
    short: "Этап 5 · Мультибанк",
    title: "Подключение 2–4+ банков и синергия",
    metric: "Share of Checkout «До / После» + естественный контроль Ozon",
    hypothesis:
      "Даёт ли появление Т-Банка и Альфы нелинейный скачок доверия и доли чекаута?",
    trap: "Сезонность у мерчанта отсекается сравнением скачка нового банка с фоновой группой Ozon Банка.",
  },
];

function applyStageToTenant(
  base: TenantConfig,
  stageId: StageId,
  isRepeatVisit: boolean,
): TenantConfig {
  const clone: TenantConfig = structuredClone(base);

  if (stageId === 1) {
    clone.payment_list.default_selected = "sbp";
  } else if (stageId === 2) {
    clone.ozon.label = "По телефону · В 1 клик";
    clone.payment_list.default_selected = "ozon";
    clone.payment_list.methods = clone.payment_list.methods.map((m) =>
      m.id === "ozon"
        ? {
            ...m,
            label: "По телефону · В 1 клик",
            caption: "Без ввода карты · подтверждение в банке",
          }
        : m,
    );
  } else if (stageId === 3) {
    clone.ozon.label = "A3 Pay · Выбрать банк";
    clone.payment_list.default_selected = "ozon";
    clone.payment_list.methods = [
      {
        id: "ozon",
        label: "Ozon Банк",
        caption: "Работает сейчас · по номеру телефона",
        logo: "slot",
        logo_src: "/cjm/banks/ozon.svg",
        logo_src_extra: [],
        amount: null,
        row_action: "select",
      },
      {
        id: "sbp",
        label: "СБП",
        caption: "Другие банки — скоро",
        logo: "slot",
        logo_src: "/cjm/sbp.svg",
        logo_src_extra: [],
        amount: null,
        row_action: "select",
      },
      {
        id: "card",
        label: "Картой онлайн",
        caption: "Visa, Mastercard, МИР",
        logo: "slot",
        logo_src: "/cjm/card.svg",
        logo_src_extra: [],
        amount: null,
        row_action: "select",
      },
    ];
  } else if (stageId === 4) {
    clone.payment_list.default_selected = "ozon";
    clone.payment_list.methods = clone.payment_list.methods.map((m) =>
      m.id === "ozon"
        ? {
            ...m,
            caption: isRepeatVisit
              ? "По номеру телефона · без ввода карты"
              : "По номеру телефона · +5% кешбэк (+475 ₽)",
          }
        : m,
    );
  } else if (stageId === 5) {
    clone.payment_list.default_selected = "ozon";
    clone.payment_list.methods = clone.payment_list.methods.map((m) =>
      m.id === "ozon"
        ? {
            ...m,
            label: "A3 Pay · Своим банком",
            caption: "Ozon Банк · Т-Банк · Альфа-Банк",
          }
        : m,
    );
  }

  return clone;
}

export function A3CjmApp() {
  const [baseTenant, setBaseTenant] = useState<TenantConfig | null>(null);
  const [stageId, setStageId] = useState<StageId>(1);
  const [isRepeatVisit, setIsRepeatVisit] = useState(false);
  const [forcedState, setForcedState] = useState<ForcedState>(null);
  const [initialStage, setInitialStage] = useState<DemoStage | null>(null);
  const [liveStage, setLiveStage] = useState<DemoStage>("contractor");
  const [instanceKey, setInstanceKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadTenant("?tenant=forma").then((loaded) => {
      if (!cancelled) setBaseTenant(loaded.theme.tenant);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const builtTheme: BuiltTheme | null = useMemo(() => {
    if (!baseTenant) return null;
    const configured = applyStageToTenant(baseTenant, stageId, isRepeatVisit);
    return buildTheme(configured);
  }, [baseTenant, stageId, isRepeatVisit]);

  useTenantFontFace(builtTheme?.fontFaceCss ?? null);

  const stage = STAGES.find((s) => s.id === stageId) ?? STAGES[0];

  function switchStage(next: StageId) {
    setStageId(next);
    setIsRepeatVisit(false);
    setForcedState(null);
    setInitialStage(null);
    setInstanceKey((k) => k + 1);
  }

  function applyPreset(nextStage: DemoStage | null, nextForced: ForcedState) {
    setInitialStage(nextStage);
    setForcedState(nextForced);
    setInstanceKey((k) => k + 1);
  }

  if (!builtTheme) {
    return <div style={{ minHeight: "100dvh", backgroundColor: "#EFEFF2" }} />;
  }

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#EFEFF2",
        color: "#121212",
        fontFamily: "var(--t-font-family, sans-serif)",
      }}
      className="flex flex-col"
    >
      {/* Верхняя панель переключения 5 этапов */}
      <header className="w-full px-4 py-3 bg-[#15191E] text-white border-b border-white/10">
        <div className="max-w-[1160px] mx-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-[13px] font-bold tracking-tight px-2.5 py-0.5 rounded-[8px] bg-white text-[#121212]">
                FORMA · РЕЛЬСЫ FASTTEST
              </span>
              <span className="text-[13px] text-white/75">
                ScreenHost + PhoneFrame + PhoneGateBlock + PushBanner + общие экраны банка
              </span>
            </div>
            <div className="flex items-center gap-2">
              {stageId === 4 && (
                <button
                  type="button"
                  onClick={() => {
                    setIsRepeatVisit((v) => !v);
                    setInstanceKey((k) => k + 1);
                  }}
                  className="px-3 py-1.5 rounded-[10px] bg-white/15 hover:bg-white/25 text-[12px] font-medium text-white cursor-pointer"
                >
                  {isRepeatVisit ? "2-й визит (без промо)" : "1-й визит (+5% кешбэк)"}
                </button>
              )}
              <button
                type="button"
                onClick={() => switchStage(stageId)}
                className="px-3 py-1.5 rounded-[10px] bg-white/10 hover:bg-white/20 text-[12px] font-medium text-white cursor-pointer"
              >
                Сбросить сценарий
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {STAGES.map((s) => {
              const active = s.id === stageId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => switchStage(s.id)}
                  className={`px-3 py-1.5 rounded-[10px] text-[12px] font-semibold cursor-pointer ${
                    active
                      ? "bg-[#005BFF] text-white"
                      : "bg-white/10 text-white/85 hover:bg-white/15"
                  }`}
                >
                  {s.short}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Рабочая область: слева настоящий PhoneFrame + ScreenHost, справа CJM-управление */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[410px_1fr] gap-8 items-start">
        <div className="flex justify-center">
          <div
            style={{
              width: 390,
              height: 844,
              borderRadius: 42,
              overflow: "hidden",
            }}
            className="shadow-xl border border-black/10"
          >
            <ScreenHost
              key={`${stageId}-${isRepeatVisit}-${instanceKey}`}
              theme={builtTheme}
              forcedState={forcedState}
              showHandoff={false}
              initialStage={initialStage}
              onStageChange={setLiveStage}
            />
          </div>
        </div>

        <aside className="flex flex-col gap-5">
          <div className="p-6 rounded-[20px] bg-white border border-black/10 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EFEFF2] text-[#6E6E73]">
                {stage.short}
              </span>
              <span className="text-[12px] font-medium text-[#6E6E73]">
                Стадия ScreenHost: <strong className="text-[#121212]">{liveStage}</strong>
              </span>
            </div>
            <h1 className="text-[24px] font-bold tracking-tight text-[#121212] leading-tight">
              {stage.title}
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-[14px] bg-[#F5F5F7]">
                <div className="text-[11px] font-semibold text-[#6E6E73] mb-1">Гипотеза</div>
                <p className="text-[13px] text-[#121212] leading-snug">{stage.hypothesis}</p>
              </div>
              <div className="p-3.5 rounded-[14px] bg-[#F5F5F7]">
                <div className="text-[11px] font-semibold text-[#6E6E73] mb-1">Что измеряем</div>
                <p className="text-[13px] text-[#121212] leading-snug">{stage.metric}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-[14px] border border-black/10">
              <div className="text-[11px] font-semibold text-[#005BFF] mb-1">
                Ловушка данных и защита
              </div>
              <p className="text-[13px] text-[#6E6E73] leading-snug">{stage.trap}</p>
            </div>
          </div>

          <div className="p-6 rounded-[20px] bg-white border border-black/10 flex flex-col gap-3">
            <h2 className="text-[16px] font-bold text-[#121212]">
              Быстрый переход по стадиям и состояниям ScreenHost
            </h2>
            <p className="text-[13px] text-[#6E6E73]">
              Переключает реальные стадии и `forcedState` движка `ScreenHost` слева:
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Чекаут (начало)", stage: "contractor" as DemoStage, forced: null as ForcedState },
                { label: "Выбран Ozon Банк + телефон", stage: "contractor" as DemoStage, forced: "ozon_selected" as ForcedState },
                { label: "Проверка номера (лоадер)", stage: "contractor" as DemoStage, forced: "phone_checking" as ForcedState },
                { label: "Не клиент (9990000000)", stage: "contractor" as DemoStage, forced: "phone_error" as ForcedState },
                { label: "Пуш поверх экрана", stage: "push" as DemoStage, forced: "cta_sent" as ForcedState },
                { label: "Splash Ozon Банка", stage: "splash" as DemoStage, forced: null as ForcedState },
                { label: "Оплата в Ozon Банке", stage: "bank_payment" as DemoStage, forced: null as ForcedState },
                { label: "Чек в Ozon Банке", stage: "bank_success" as DemoStage, forced: null as ForcedState },
                { label: "Успех возврата в FORMA", stage: "paid" as DemoStage, forced: null as ForcedState },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.stage, p.forced)}
                  className="px-3 py-2 rounded-[12px] bg-[#EFEFF2] hover:bg-[#E5E5EA] text-[12px] font-semibold text-[#121212] cursor-pointer"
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

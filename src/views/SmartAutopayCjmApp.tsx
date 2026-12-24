import { useMemo, useState } from "react";

import { CjmShowcaseLayout } from "./CjmShowcaseLayout";
import { CjmStagePresetsCard } from "./CjmStagePresetsCard";
import {
  SmartAutopayPhoneViews,
  type ConnectedAutopay,
} from "./SmartAutopayPhoneViews";
import { type AutopayScreen } from "./smart-autopay-data";

interface TabMeta {
  id: AutopayScreen;
  label: string;
  title: string;
  description: string;
}

const TABS: readonly TabMeta[] = [
  {
    id: "list",
    label: "1. Автоплатежи",
    title: "Раздел «Автоплатежи»",
    description:
      "Точка входа: список подключённых автоплатежей и кнопка «Создать автоплатеж», открывающая выбор типа автоплатежа.",
  },
  {
    id: "categories",
    label: "2. Категории",
    title: "Подключить автоплатеж · Категории",
    description:
      "Выбор категории «Мобильная связь» открывает шторку способа пополнения («Автоплатеж по дате» или «Умный автоплатеж»).",
  },
  {
    id: "setup",
    label: "3. Подключение УАП",
    title: "Форма подключения «Умный автоплатеж»",
    description:
      "Расчёт на 30 дней вперёд с резервом 20 ₽, настройка месячного лимита (код ошибки 160 при превышении), ссылка «Как это работает» и обязательное согласие с офертой.",
  },
  {
    id: "how_it_works",
    label: "4. Как это работает и FAQ",
    title: "Описание услуги, логика списаний и FAQ",
    description:
      "4 сценария работы УАП МегаФона, пример расчёта за месяц, аккордеон частых вопросов и ссылка на условия оферты.",
  },
  {
    id: "success",
    label: "5. Подключено",
    title: "Подтверждение подключения",
    description:
      "Итоговые параметры подключённого Умного автоплатежа и возврат в список, где он сразу появляется.",
  },
];

const REQUIREMENTS_CHECKLIST = [
  "Название «Умный автоплатеж» + описание расчёта на 30 дней вперёд с резервом 20 ₽",
  "4 сценария логики в «Как это работает» и FAQ (нехватка денег +20 ₽, хватает, минус, лимит)",
  "Установка месячного лимита с пояснением его назначения и кодом ошибки 160",
  "Обязательное согласие с офертой оператора по ссылке перед подключением",
] as const;

interface Preset {
  label: string;
  screen: AutopayScreen;
  createSheet?: boolean;
  modeSheet?: boolean;
}

const PRESETS: readonly Preset[] = [
  { label: "Список автоплатежей", screen: "list" },
  { label: "Шторка создания", screen: "list", createSheet: true },
  { label: "Категории", screen: "categories" },
  { label: "Выбор: По дате / Умный", screen: "categories", modeSheet: true },
  { label: "Форма подключения", screen: "setup" },
  { label: "Как это работает + FAQ", screen: "how_it_works" },
  { label: "Успех подключения", screen: "success" },
];

export function SmartAutopayCjmApp() {
  const [screen, setScreen] = useState<AutopayScreen>("list");
  const [createSheetOpen, setCreateSheetOpen] = useState(false);
  const [modeSheetOpen, setModeSheetOpen] = useState(false);
  const [connected, setConnected] = useState<ConnectedAutopay | null>(null);

  const tabs = useMemo(
    () => TABS.map((t) => ({ id: t.id, label: t.label })),
    [],
  );
  const activeMeta = TABS.find((t) => t.id === screen) ?? TABS[0];

  function handleSelectScreen(next: AutopayScreen) {
    setCreateSheetOpen(false);
    setModeSheetOpen(false);
    setScreen(next);
  }

  function handleReset() {
    setCreateSheetOpen(false);
    setModeSheetOpen(false);
    setConnected(null);
    setScreen("list");
  }

  return (
    <CjmShowcaseLayout
      badge="МЕГАФОН · УМНЫЙ АВТОПЛАТЕЖ (УАПС)"
      badgeClassName="bg-[#00B956] text-white"
      subtitle="Кликабельный CJM подключения в приложении банка-партнёра (ВТБ Онлайн)"
      tabs={tabs}
      activeTabId={screen}
      onSelectTab={handleSelectScreen}
      activeTabClassName="bg-[#0A6CFF] text-white"
      onReset={handleReset}
      liveStage="contractor"
      phone={
        <SmartAutopayPhoneViews
          screen={screen}
          onNavigate={handleSelectScreen}
          createSheetOpen={createSheetOpen}
          onSetCreateSheetOpen={setCreateSheetOpen}
          modeSheetOpen={modeSheetOpen}
          onSetModeSheetOpen={setModeSheetOpen}
          connected={connected}
          onConnect={setConnected}
        />
      }
    >
      <div className="p-6 rounded-[20px] bg-white border border-black/10 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EFEFF2] text-[#6E6E73]">
            {activeMeta.label}
          </span>
          <span className="text-[13px] font-medium text-[#6E6E73]">
            Экран: <strong className="text-[#121212]">{screen}</strong>
          </span>
        </div>

        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-[#121212] m-0">
            {activeMeta.title}
          </h1>
          <p className="text-[14px] text-[#6E6E73] mt-1 mb-0">{activeMeta.description}</p>
        </div>

        <div className="p-4 rounded-[14px] bg-[#F7F9FC] border border-black/5 flex flex-col gap-2">
          <div className="text-[12px] font-bold uppercase tracking-wider text-[#0A6CFF]">
            Выполненные требования МегаФона (УАПС)
          </div>
          {REQUIREMENTS_CHECKLIST.map((req) => (
            <div key={req} className="flex items-start gap-2 text-[13px] text-[#15191E]">
              <span className="text-[#00A859] font-bold shrink-0">✓</span>
              <span>{req}</span>
            </div>
          ))}
        </div>
      </div>

      <CjmStagePresetsCard
        presets={PRESETS}
        onSelect={(p) => {
          setScreen(p.screen);
          setCreateSheetOpen(Boolean(p.createSheet));
          setModeSheetOpen(Boolean(p.modeSheet));
        }}
      />
    </CjmShowcaseLayout>
  );
}

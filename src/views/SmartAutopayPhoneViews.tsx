import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import { SHEET_OVERLAY_SPEC, SHEET_SCRIM_SPEC } from "./stage-motion";
import {
  AUTOPAY_CATEGORIES,
  LIMIT_EXPLANATION,
  SAMPLE_CHARGES,
  SERVICE_DESCRIPTION,
  SERVICE_NAME,
  SMART_AUTOPAY_FAQ,
  SMART_AUTOPAY_RULES,
  type AutopayCategory,
  type AutopayScreen,
} from "./smart-autopay-data";

export interface ConnectedAutopay {
  name: string;
  phone: string;
  limit: string;
}

interface PhoneViewsProps {
  screen: AutopayScreen;
  onNavigate: (next: AutopayScreen) => void;
  createSheetOpen: boolean;
  onSetCreateSheetOpen: (open: boolean) => void;
  modeSheetOpen: boolean;
  onSetModeSheetOpen: (open: boolean) => void;
  connected: ConnectedAutopay | null;
  onConnect: (item: ConnectedAutopay) => void;
}

export function SmartAutopayPhoneViews({
  screen,
  onNavigate,
  createSheetOpen,
  onSetCreateSheetOpen,
  modeSheetOpen,
  onSetModeSheetOpen,
  connected,
  onConnect,
}: PhoneViewsProps) {
  const [activeTab, setActiveTab] = useState<"templates" | "autopays">("autopays");
  const [limitValue, setLimitValue] = useState("1500");
  const [titleValue, setTitleValue] = useState("МегаФон");
  const [offerAccepted, setOfferAccepted] = useState(false);
  const [offerError, setOfferError] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({
    how: true,
    calc: true,
    limit: true,
    tariff: true,
    offer: true,
  });

  function toggleFaq(id: string) {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleConnectSubmit() {
    if (!offerAccepted) {
      setOfferError(true);
      return;
    }
    setOfferError(false);
    onConnect({
      name: titleValue.trim() || "МегаФон",
      phone: "+7 (906) 765-23-07",
      limit: limitValue.trim() || "1500",
    });
    onNavigate("success");
  }

  return (
    <div
      className="relative flex h-full w-full flex-col bg-white text-[#15191E]"
      style={{ paddingTop: "var(--cjm-safe-top, 0px)" }}
    >
      {screen === "list" && (
        <AutopayListScreen
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          connected={connected}
          onOpenCreate={() => onSetCreateSheetOpen(true)}
          onOpenSmartSetup={() => onNavigate("setup")}
        />
      )}

      {screen === "categories" && (
        <CategoriesScreen
          onBack={() => onNavigate("list")}
          onSelectCategory={(cat) => {
            if (cat.available) onSetModeSheetOpen(true);
          }}
        />
      )}

      {screen === "setup" && (
        <SetupScreen
          limitValue={limitValue}
          onChangeLimit={setLimitValue}
          titleValue={titleValue}
          onChangeTitle={setTitleValue}
          offerAccepted={offerAccepted}
          onToggleOffer={(next) => {
            setOfferAccepted(next);
            if (next) setOfferError(false);
          }}
          offerError={offerError}
          onOpenOffer={() => setOfferModalOpen(true)}
          onOpenHowItWorks={() => onNavigate("how_it_works")}
          onBack={() => onNavigate("categories")}
          onSubmit={handleConnectSubmit}
        />
      )}

      {screen === "how_it_works" && (
        <HowItWorksScreen
          openFaqIds={openFaqIds}
          onToggleFaq={toggleFaq}
          onOpenOffer={() => setOfferModalOpen(true)}
          onBack={() => onNavigate("setup")}
        />
      )}

      {screen === "success" && (
        <SuccessScreen
          connected={
            connected ?? {
              name: titleValue || "МегаФон",
              phone: "+7 (906) 765-23-07",
              limit: limitValue || "1500",
            }
          }
          onDone={() => onNavigate("list")}
        />
      )}

      {/* Шторка «Создать автоплатеж или автоперевод» */}
      <BottomSheet
        open={createSheetOpen}
        onClose={() => onSetCreateSheetOpen(false)}
        title={"Создать автоплатеж или\nавтоперевод"}
        showClose
      >
        <p className="text-[13px] text-[#6E6E73] m-0">
          Выберите один из вариантов и настройте автоматическую оплату или перевод
        </p>
        <div className="flex flex-col gap-3 mt-2">
          <button
            type="button"
            data-testid="sheet-create-autopay"
            onClick={() => {
              onSetCreateSheetOpen(false);
              onNavigate("categories");
            }}
            className="flex items-start gap-3 text-left p-2 rounded-[12px] hover:bg-[#F5F6F8] cursor-pointer"
          >
            <span className="shrink-0 w-9 h-9 rounded-full bg-[#F2F3F7] flex items-center justify-center text-[#15191E]">
              <CalendarIcon />
            </span>
            <div>
              <div className="text-[15px] font-semibold text-[#15191E]">Автоплатеж</div>
              <div className="text-[12px] text-[#6E6E73] mt-0.5">
                Для оплаты счетов, ЖКУ, мобильной связи и интернета
              </div>
            </div>
          </button>
          <div className="flex items-start gap-3 p-2 opacity-75">
            <span className="shrink-0 w-9 h-9 rounded-full bg-[#F2F3F7] flex items-center justify-center">
              <img src="/cjm/sbp.svg" alt="" width={20} height={20} />
            </span>
            <div>
              <div className="text-[15px] font-semibold text-[#15191E]">
                Автопополнение через СБП
              </div>
              <div className="text-[12px] text-[#6E6E73] mt-0.5">
                Из другого банка на счет ВТБ по дате или по балансу
              </div>
            </div>
          </div>
        </div>
      </BottomSheet>

      {/* Шторка «Выберите, как пополнять счет» */}
      <BottomSheet
        open={modeSheetOpen}
        onClose={() => onSetModeSheetOpen(false)}
        title={"Выберите,\nкак пополнять счет"}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3 p-2 opacity-75">
            <span className="shrink-0 w-8 h-8 rounded-full bg-[#F2F3F7] flex items-center justify-center text-[#15191E]">
              <CalendarIcon />
            </span>
            <div>
              <div className="text-[15px] font-semibold text-[#15191E]">Автоплатеж по дате</div>
              <div className="text-[12px] text-[#6E6E73] mt-0.5">
                Счет телефона пополнится на нужную сумму в выбранный день
              </div>
            </div>
          </div>
          <button
            type="button"
            data-testid="sheet-smart-autopay"
            onClick={() => {
              onSetModeSheetOpen(false);
              onNavigate("setup");
            }}
            className="flex items-start gap-3 text-left p-2 rounded-[12px] hover:bg-[#F5F6F8] cursor-pointer"
          >
            <span className="shrink-0 w-8 h-8 rounded-full bg-[#E8F1FF] flex items-center justify-center text-[#0A6CFF]">
              <SmartClockIcon />
            </span>
            <div>
              <div className="text-[15px] font-semibold text-[#15191E]">{SERVICE_NAME}</div>
              <div className="text-[12px] text-[#6E6E73] mt-0.5">
                Автоматически пополняет счет на 30 дней вперед с учетом баланса, тарифа, подписок и
                резерва 20 ₽
              </div>
            </div>
          </button>
        </div>
      </BottomSheet>

      {/* Шторка с условиями оферты */}
      <BottomSheet
        open={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        title="Условия оферты УАПС"
        showClose
      >
        <p className="text-[13px] leading-relaxed text-[#4B5563] m-0">
          {SERVICE_DESCRIPTION}
        </p>
        <p className="text-[13px] leading-relaxed text-[#4B5563] m-0">
          Оператор самостоятельно определяет сумму и момент каждого пополнения. При превышении
          установленного клиентом месячного лимита операция отклоняется с кодом 160, а уведомление
          направляется оператором.
        </p>
        <button
          type="button"
          onClick={() => {
            setOfferAccepted(true);
            setOfferError(false);
            setOfferModalOpen(false);
          }}
          className="mt-2 w-full h-11 rounded-[14px] bg-[#0A6CFF] text-white text-[14px] font-semibold cursor-pointer"
        >
          Принять условия оферты
        </button>
      </BottomSheet>
    </div>
  );
}

function AutopayListScreen({
  activeTab,
  onSelectTab,
  connected,
  onOpenCreate,
  onOpenSmartSetup,
}: {
  activeTab: "templates" | "autopays";
  onSelectTab: (tab: "templates" | "autopays") => void;
  connected: ConnectedAutopay | null;
  onOpenCreate: () => void;
  onOpenSmartSetup: () => void;
}) {
  return (
    <>
      <header className="h-11 px-4 flex items-center shrink-0">
        <span className="text-[20px] text-[#15191E]" aria-hidden="true">
          ‹
        </span>
      </header>

      <div className="grid grid-cols-2 border-b border-[#E5E7EB] shrink-0">
        <button
          type="button"
          onClick={() => onSelectTab("templates")}
          className={`py-2.5 text-[14px] font-semibold cursor-pointer ${
            activeTab === "templates"
              ? "text-[#15191E] border-b-2 border-[#15191E]"
              : "text-[#6E6E73]"
          }`}
        >
          Шаблоны
        </button>
        <button
          type="button"
          onClick={() => onSelectTab("autopays")}
          className={`py-2.5 text-[14px] font-semibold cursor-pointer ${
            activeTab === "autopays"
              ? "text-[#15191E] border-b-2 border-[#15191E]"
              : "text-[#6E6E73]"
          }`}
        >
          Автоплатежи
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">
        {activeTab === "templates" ? (
          <div className="text-[13px] text-[#6E6E73] py-6 text-center">
            Сохранённых шаблонов пока нет
          </div>
        ) : (
          <>
            {connected && (
              <div>
                <div className="text-[12px] text-[#6E6E73] mb-2">{SERVICE_NAME}</div>
                <button
                  type="button"
                  onClick={onOpenSmartSetup}
                  className="w-full flex items-center gap-3 text-left py-2 cursor-pointer"
                >
                  <MegafonBadge />
                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-medium text-[#15191E]">{connected.name}</div>
                    <div className="text-[12px] text-[#6E6E73]">
                      {connected.phone} · лимит {connected.limit} ₽/мес
                    </div>
                  </div>
                  <span className="text-[12px] font-semibold text-[#00A859] shrink-0">Активен</span>
                </button>
              </div>
            )}

            <div>
              <div className="text-[12px] text-[#6E6E73] mb-2">По дате</div>
              <div className="flex items-center gap-3 py-2">
                <span className="w-9 h-9 rounded-full bg-[#2E7BF6] flex items-center justify-center shrink-0">
                  <span className="w-4 h-4 rounded-full bg-white block" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] font-medium text-[#15191E]">Себе из Альфы</div>
                  <div className="text-[12px] text-[#6E6E73]">10 числа каждого месяца</div>
                </div>
                <span className="text-[15px] font-medium text-[#15191E] tabular-nums">38 000 ₽</span>
              </div>
            </div>
          </>
        )}
      </div>

      <footer
        className="px-4 pt-2 shrink-0"
        style={{ paddingBottom: "calc(16px + var(--cjm-safe-bottom, 0px))" }}
      >
        <button
          type="button"
          data-testid="create-autopay-btn"
          onClick={onOpenCreate}
          className="w-full h-12 rounded-[14px] bg-[#0A6CFF] text-white text-[15px] font-semibold cursor-pointer"
        >
          Создать автоплатеж
        </button>
      </footer>
    </>
  );
}

function CategoriesScreen({
  onBack,
  onSelectCategory,
}: {
  onBack: () => void;
  onSelectCategory: (cat: AutopayCategory) => void;
}) {
  return (
    <>
      <header className="h-12 px-4 flex items-center gap-4 shrink-0">
        <button
          type="button"
          aria-label="Назад"
          onClick={onBack}
          className="text-[22px] text-[#15191E] cursor-pointer leading-none"
        >
          ‹
        </button>
        <h1 className="text-[17px] font-semibold text-[#15191E] m-0">Подключить автоплатеж</h1>
      </header>

      <div
        className="flex-1 overflow-y-auto px-4 py-2 flex flex-col gap-3"
        style={{ paddingBottom: "calc(20px + var(--cjm-safe-bottom, 0px))" }}
      >
        {AUTOPAY_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            data-testid={`cat-${cat.id}`}
            onClick={() => onSelectCategory(cat)}
            className="flex items-center gap-3.5 py-1.5 text-left cursor-pointer"
          >
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-[16px]"
              style={{ backgroundColor: cat.bg }}
            >
              {categoryGlyph(cat.icon)}
            </span>
            <span className="text-[15px] text-[#15191E] font-normal">{cat.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function SetupScreen({
  limitValue,
  onChangeLimit,
  titleValue,
  onChangeTitle,
  offerAccepted,
  onToggleOffer,
  offerError,
  onOpenOffer,
  onOpenHowItWorks,
  onBack,
  onSubmit,
}: {
  limitValue: string;
  onChangeLimit: (val: string) => void;
  titleValue: string;
  onChangeTitle: (val: string) => void;
  offerAccepted: boolean;
  onToggleOffer: (val: boolean) => void;
  offerError: boolean;
  onOpenOffer: () => void;
  onOpenHowItWorks: () => void;
  onBack: () => void;
  onSubmit: () => void;
}) {
  return (
    <>
      <header className="h-12 px-4 flex items-center gap-4 shrink-0">
        <button
          type="button"
          aria-label="Назад"
          onClick={onBack}
          className="text-[22px] text-[#15191E] cursor-pointer leading-none"
        >
          ‹
        </button>
        <h1 className="text-[17px] font-semibold text-[#15191E] m-0">{SERVICE_NAME}</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-2 flex flex-col gap-4">
        {/* Карточка счёта списания */}
        <div className="p-3.5 rounded-[14px] bg-[#F2F3F7] flex items-center justify-between">
          <div>
            <div className="text-[12px] text-[#6E6E73]">Мастер-счет в рублях · 2896 ▾</div>
            <div className="text-[20px] font-bold text-[#15191E] mt-0.5 tabular-nums">
              1 967,85 ₽
            </div>
          </div>
          <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[13px] font-bold text-[#6E6E73]">
            ₽
          </span>
        </div>

        {/* Получатель */}
        <div className="border-b border-[#E5E7EB] pb-2.5">
          <div className="text-[12px] text-[#6E6E73] mb-1.5">Получатель</div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#15191E] text-white text-[12px] flex items-center justify-center">
                👤
              </span>
              <span className="text-[15px] font-medium text-[#15191E]">+7 (906) 765-23-07</span>
            </div>
            <MegafonBadge size={28} />
          </div>
        </div>

        {/* Лимит в месяц */}
        <div className="border-b border-[#E5E7EB] pb-2">
          <label htmlFor="uap-limit" className="block text-[12px] text-[#6E6E73] mb-1">
            Списывать не более (лимит в месяц)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="uap-limit"
              type="text"
              inputMode="numeric"
              value={limitValue}
              onChange={(e) => onChangeLimit(e.target.value.replace(/[^\d]/g, ""))}
              style={{ fontSize: 16 }}
              className="w-20 font-medium text-[#15191E] bg-transparent outline-none tabular-nums"
            />
            <span className="text-[15px] text-[#6E6E73]">₽ в месяц</span>
          </div>
          <p className="text-[11px] leading-snug text-[#6E6E73] mt-1.5 mb-0">{LIMIT_EXPLANATION}</p>
        </div>

        {/* Название */}
        <div className="border-b border-[#E5E7EB] pb-2">
          <label htmlFor="uap-title" className="block text-[12px] text-[#6E6E73] mb-1">
            Название
          </label>
          <input
            id="uap-title"
            type="text"
            value={titleValue}
            onChange={(e) => onChangeTitle(e.target.value)}
            style={{ fontSize: 16 }}
            className="w-full font-medium text-[#15191E] bg-transparent outline-none"
          />
        </div>

        {/* Описание расчёта по требованиям МегаФона */}
        <div className="p-3 rounded-[12px] bg-[#F5F8FF] border border-[#DCE8FF]">
          <div className="text-[12px] font-semibold text-[#15191E] mb-1">
            Правила расчёта суммы
          </div>
          <p className="text-[12px] leading-snug text-[#4B5563] m-0">{SERVICE_DESCRIPTION}</p>
          <button
            type="button"
            data-testid="how-it-works-link"
            onClick={onOpenHowItWorks}
            className="mt-2 text-[13px] font-semibold text-[#0A6CFF] cursor-pointer"
          >
            Как это работает →
          </button>
        </div>

        {/* Согласие с офертой */}
        <div>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              data-testid="offer-checkbox"
              checked={offerAccepted}
              onChange={(e) => onToggleOffer(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0A6CFF] cursor-pointer shrink-0"
            />
            <span className="text-[12px] leading-snug text-[#4B5563]">
              Соглашаюсь с условиями услуги «{SERVICE_NAME}» и{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenOffer();
                }}
                className="text-[#0A6CFF] underline cursor-pointer"
              >
                офертой оператора
              </button>
            </span>
          </label>
          {offerError && (
            <div className="text-[12px] text-[#DC2626] mt-1">
              Подтвердите согласие с офертой перед подключением
            </div>
          )}
        </div>
      </div>

      <footer
        className="px-4 pt-2 shrink-0"
        style={{ paddingBottom: "calc(16px + var(--cjm-safe-bottom, 0px))" }}
      >
        <button
          type="button"
          data-testid="connect-autopay-btn"
          onClick={onSubmit}
          className={`w-full h-12 rounded-[14px] text-white text-[15px] font-semibold cursor-pointer ${
            offerAccepted ? "bg-[#0A6CFF]" : "bg-[#93BFFF]"
          }`}
        >
          Подключить
        </button>
      </footer>
    </>
  );
}

function HowItWorksScreen({
  openFaqIds,
  onToggleFaq,
  onOpenOffer,
  onBack,
}: {
  openFaqIds: Record<string, boolean>;
  onToggleFaq: (id: string) => void;
  onOpenOffer: () => void;
  onBack: () => void;
}) {
  return (
    <>
      <header className="h-11 px-4 flex items-center shrink-0 bg-[#F2F3F7]">
        <button
          type="button"
          aria-label="Назад"
          onClick={onBack}
          className="text-[22px] text-[#15191E] cursor-pointer leading-none"
        >
          ‹
        </button>
      </header>

      <div
        className="flex-1 overflow-y-auto bg-[#F2F3F7] flex flex-col gap-3"
        style={{ paddingBottom: "calc(20px + var(--cjm-safe-bottom, 0px))" }}
      >
        {/* Описание услуги */}
        <div className="bg-white rounded-b-[20px] px-4 pb-5 pt-1">
          <h1 className="text-[22px] font-bold text-[#15191E] m-0">{SERVICE_NAME}</h1>
          <p className="text-[13px] leading-snug text-[#4B5563] mt-2 mb-0">
            {SERVICE_DESCRIPTION}
          </p>
        </div>

        {/* Как это работает + карточка примера */}
        <div className="bg-white rounded-[20px] p-4 flex flex-col gap-3">
          <h2 className="text-[18px] font-bold text-[#15191E] m-0">Как это работает</h2>
          <div className="flex flex-col gap-2.5">
            {SMART_AUTOPAY_RULES.map((rule) => (
              <div key={rule.title} className="text-[13px] leading-snug">
                <span className="font-semibold text-[#15191E]">{rule.title}: </span>
                <span className="text-[#4B5563]">{rule.text}</span>
              </div>
            ))}
          </div>

          {/* Иллюстрация графика списаний */}
          <div className="mt-1 p-3 rounded-[16px] bg-[#2D7EFF] flex flex-col gap-2">
            {SAMPLE_CHARGES.map((c) => (
              <div key={c.date} className="bg-white rounded-[12px] px-3 py-2 flex justify-between">
                <div>
                  <div className="text-[12px] font-semibold text-[#15191E]">{c.title}</div>
                  <div className="text-[11px] text-[#6E6E73]">{c.date}</div>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#F2F3F7] text-[10px] text-[#4B5563]">
                    {c.tag}
                  </span>
                </div>
                <span className="text-[12px] font-semibold text-[#15191E] tabular-nums">
                  {c.amount}
                </span>
              </div>
            ))}
            <div className="bg-white rounded-[12px] px-3 py-2.5 flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[12px] font-bold">
                ₽
              </span>
              <div>
                <div className="text-[12px] font-semibold text-[#15191E]">
                  Итого за месяц 3 автоплатежа
                </div>
                <div className="text-[11px] text-[#6E6E73]">На 1 000 ₽</div>
              </div>
            </div>
          </div>
        </div>

        {/* Частые вопросы */}
        <div className="bg-white rounded-[20px] p-4 flex flex-col gap-3">
          <h2 className="text-[18px] font-bold text-[#15191E] m-0">Частые вопросы</h2>
          <div className="flex flex-col gap-3">
            {SMART_AUTOPAY_FAQ.map((item) => {
              const isOpen = Boolean(openFaqIds[item.id]);
              return (
                <div key={item.id} className="border-b border-[#F2F3F7] pb-2.5 last:border-none">
                  <button
                    type="button"
                    onClick={() => onToggleFaq(item.id)}
                    className="w-full flex items-start justify-between gap-2 text-left cursor-pointer"
                  >
                    <span className="text-[14px] font-medium text-[#15191E]">
                      {item.question}
                    </span>
                    <span className="text-[12px] text-[#15191E] shrink-0 mt-0.5">
                      {isOpen ? "▲" : "▼"}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="text-[13px] leading-snug text-[#6E6E73] mt-1.5 mb-0">
                      {item.answer}
                      {item.hasOfferLink && (
                        <button
                          type="button"
                          onClick={onOpenOffer}
                          className="text-[#0A6CFF] cursor-pointer"
                        >
                          по ссылке
                        </button>
                      )}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

function SuccessScreen({
  connected,
  onDone,
}: {
  connected: ConnectedAutopay;
  onDone: () => void;
}) {
  return (
    <div
      className="flex-1 flex flex-col justify-between px-4 pt-12"
      style={{ paddingBottom: "calc(16px + var(--cjm-safe-bottom, 0px))" }}
    >
      <div className="flex flex-col items-center text-center">
        <span className="w-16 h-16 rounded-full bg-[#E6F7EE] text-[#00A859] flex items-center justify-center text-[28px] font-bold">
          ✓
        </span>
        <h1 className="text-[20px] font-bold text-[#15191E] mt-4 mb-1">
          {SERVICE_NAME} подключён
        </h1>
        <p className="text-[13px] text-[#6E6E73] m-0">
          Счёт будет пополняться автоматически с учётом баланса и резерва 20 ₽
        </p>

        <div className="w-full mt-6 p-4 rounded-[16px] bg-[#F5F6F8] text-left flex flex-col gap-2 text-[13px]">
          <div className="flex justify-between">
            <span className="text-[#6E6E73]">Услуга</span>
            <span className="font-semibold text-[#15191E]">{connected.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6E6E73]">Телефон</span>
            <span className="font-semibold text-[#15191E]">{connected.phone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6E6E73]">Месячный лимит</span>
            <span className="font-semibold text-[#15191E]">{connected.limit} ₽ в месяц</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6E6E73]">Оферта оператора</span>
            <span className="font-semibold text-[#00A859]">Принята</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        data-testid="back-to-autopays-btn"
        onClick={onDone}
        className="w-full h-12 rounded-[14px] bg-[#0A6CFF] text-white text-[15px] font-semibold cursor-pointer"
      >
        К автоплатежам
      </button>
    </div>
  );
}

function BottomSheet({
  open,
  onClose,
  title,
  showClose = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  showClose?: boolean;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={SHEET_SCRIM_SPEC}
            onClick={onClose}
            className="absolute inset-0 z-30"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
          />
          <m.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={SHEET_OVERLAY_SPEC}
            className="absolute inset-x-0 bottom-0 z-40 bg-white rounded-t-[24px] px-5 pt-3 flex flex-col gap-3"
            style={{ paddingBottom: "calc(20px + var(--cjm-safe-bottom, 0px))" }}
          >
            <div className="self-center w-9 h-1 rounded-full bg-[#D1D5DB]" />
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-[19px] font-bold text-[#15191E] m-0 whitespace-pre-line leading-tight">
                {title}
              </h2>
              {showClose && (
                <button
                  type="button"
                  aria-label="Закрыть"
                  onClick={onClose}
                  className="text-[18px] text-[#6E6E73] cursor-pointer leading-none p-1"
                >
                  ✕
                </button>
              )}
            </div>
            {children}
          </m.div>
        </>
      )}
    </AnimatePresence>
  );
}

function MegafonBadge({ size = 36 }: { size?: number }) {
  return (
    <span
      className="rounded-full bg-[#00B956] text-white font-bold flex items-center justify-center shrink-0"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.44) }}
    >
      M
    </span>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="4" width="14" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 8H17" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 2.5V5M13 2.5V5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function SmartClockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 6.5V10L12.5 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function categoryGlyph(icon: AutopayCategory["icon"]): string {
  switch (icon) {
    case "phone":
      return "📱";
    case "home":
      return "🏠";
    case "wifi":
      return "📶";
    case "tax":
      return "🏛";
    case "car":
      return "🚌";
    case "book":
      return "📖";
    case "game":
      return "🎮";
    case "gift":
      return "🎁";
  }
}

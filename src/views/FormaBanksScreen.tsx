import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import { PrimaryButton } from "@demo/components/PrimaryButton";
import { OZON_LABEL } from "@demo/theme/tenant.schema";
import { SHEET_OVERLAY_SPEC, SHEET_SCRIM_SPEC } from "./stage-motion";

interface BankOption {
  id: string;
  name: string;
  logoSrc: string;
  active?: boolean;
}

const BANKS: BankOption[] = [
  { id: "sber", name: "Сбербанк", logoSrc: "/cjm/banks/sber.svg" },
  { id: "vtb", name: "ВТБ", logoSrc: "/cjm/banks/vtb.svg" },
  { id: "tbank", name: "Т-Банк", logoSrc: "/cjm/banks/tbank.svg" },
  { id: "alfa", name: "Альфа-Банк", logoSrc: "/cjm/banks/alfa.svg" },
  { id: "ozon", name: OZON_LABEL, logoSrc: "/cjm/banks/ozon.svg", active: true },
  { id: "yandex", name: "Яндекс Банк", logoSrc: "/cjm/banks/yandex.svg" },
  { id: "wb", name: "Wildberries банк", logoSrc: "/cjm/banks/wb.svg" },
  { id: "raif", name: "Райффайзен банк", logoSrc: "/cjm/banks/raif.svg" },
];

interface Props {
  onSelectOzon: () => void;
  onBack: () => void;
}

/**
 * Экран «Выберите банк» (макет Figma 192:12300) для маршрута `/forma-banks`.
 *
 * Показывается после выбора «Оплата в приложении банка» на чекауте:
 * нажатие на Ozon Банк переводит на `FormaPhoneScreen` (`ozon_rail`),
 * нажатие на любой другой банк открывает шторку «Скоро» с переходом на Ozon Банк.
 */
export function FormaBanksScreen({ onSelectOzon, onBack }: Props) {
  const [soonBank, setSoonBank] = useState<BankOption | null>(null);

  return (
    <div
      data-testid="forma-banks"
      className="relative flex h-full w-full flex-col"
      style={{
        backgroundColor: "var(--t-surface-background)",
        color: "var(--t-text-primary)",
        fontFamily: "var(--t-font-family)",
      }}
    >
      {/* Шапка: круглая кнопка назад + «Выберите банк» */}
      <header
        className="flex items-center justify-between shrink-0"
        style={{ height: 48, padding: "0 var(--t-page-padding)" }}
      >
        <button
          type="button"
          data-testid="banks-back"
          aria-label="Назад к оформлению заказа"
          onClick={onBack}
          className="inline-flex items-center justify-center rounded-full cursor-pointer"
          style={{
            width: 36,
            height: 36,
            backgroundColor: "var(--t-surface-card)",
            border: "1px solid var(--t-surface-divider)",
            color: "var(--t-text-primary)",
            fontSize: 18,
          }}
        >
          ‹
        </button>
        <h1
          data-testid="page-title"
          style={{
            fontSize: 16,
            fontWeight: "var(--t-emphasis-weight)",
            margin: 0,
          }}
        >
          Выберите банк
        </h1>
        <span style={{ width: 36 }} />
      </header>

      {/* Список банков */}
      <div
        data-testid="scroll-container"
        className="no-scrollbar flex flex-1 min-h-0 flex-col overflow-y-auto"
        style={{
          padding: "12px var(--t-page-padding) 24px",
          gap: 10,
        }}
      >
        {BANKS.map((bank) => (
          <button
            key={bank.id}
            type="button"
            data-testid={`bank-row-${bank.id}`}
            onClick={() => {
              if (bank.active) {
                onSelectOzon();
              } else {
                setSoonBank(bank);
              }
            }}
            className="flex w-full shrink-0 items-center justify-between text-left cursor-pointer"
            style={{
              height: 58,
              paddingInline: 14,
              borderRadius: 14,
              backgroundColor: "var(--t-surface-card)",
              border: "none",
            }}
          >
            <span className="flex items-center gap-3 min-w-0">
              <img
                src={bank.logoSrc}
                alt=""
                aria-hidden="true"
                width={38}
                height={38}
                style={{ width: 38, height: 38, flexShrink: 0, display: "block" }}
              />
              <span
                className="truncate"
                style={{
                  fontSize: 16,
                  fontWeight: "var(--t-emphasis-weight)",
                  color: "var(--t-text-primary)",
                }}
              >
                {bank.name}
              </span>
            </span>
            <span
              aria-hidden="true"
              style={{ fontSize: 18, color: "var(--t-text-muted)", flexShrink: 0 }}
            >
              ›
            </span>
          </button>
        ))}
      </div>

      {/* Шторка для неподключённых банков */}
      <AnimatePresence>
        {soonBank && (
          <>
            <m.div
              key="banks-soon-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={SHEET_SCRIM_SPEC}
              onClick={() => setSoonBank(null)}
              className="absolute inset-0 z-30"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
            />
            <m.div
              key="banks-soon-sheet"
              role="dialog"
              aria-modal="true"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={SHEET_OVERLAY_SPEC}
              className="absolute inset-x-0 bottom-0 z-40 flex flex-col"
              style={{
                backgroundColor: "var(--t-surface-card)",
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                padding: "10px 20px calc(24px + env(safe-area-inset-bottom, 0px))",
              }}
            >
              <div className="flex justify-center">
                <span
                  style={{
                    width: 36,
                    height: 4,
                    borderRadius: 999,
                    backgroundColor: "var(--t-surface-divider)",
                  }}
                />
              </div>

              <div className="flex items-start justify-between" style={{ marginTop: 14 }}>
                <img
                  src={soonBank.logoSrc}
                  alt=""
                  width={48}
                  height={48}
                  style={{ width: 48, height: 48, display: "block" }}
                />
                <button
                  type="button"
                  aria-label="Закрыть"
                  onClick={() => setSoonBank(null)}
                  className="inline-flex items-center justify-center rounded-full cursor-pointer"
                  style={{
                    marginTop: -4,
                    width: 32,
                    height: 32,
                    backgroundColor: "var(--t-surface-form)",
                    color: "var(--t-text-primary)",
                    fontSize: 13,
                    border: "none",
                  }}
                >
                  ✕
                </button>
              </div>

              <h2
                style={{
                  fontSize: 20,
                  fontWeight: "var(--t-title-weight)",
                  color: "var(--t-text-primary)",
                  margin: "14px 0 0",
                }}
              >
                {soonBank.name} — скоро
              </h2>
              <p
                style={{
                  fontSize: 14,
                  lineHeight: 1.4,
                  color: "var(--t-text-muted)",
                  margin: "8px 0 22px",
                }}
              >
                Мы уже подключаем этот банк. Сейчас можно оплатить через {OZON_LABEL} или выбрать
                другой способ на оформлении.
              </p>

              <div className="flex flex-col" style={{ gap: 10 }}>
                <PrimaryButton
                  label={`Оплатить через ${OZON_LABEL}`}
                  state="default"
                  loadingLabel=""
                  onClick={() => {
                    setSoonBank(null);
                    onSelectOzon();
                  }}
                />
                <button
                  type="button"
                  onClick={() => setSoonBank(null)}
                  className="flex items-center justify-center cursor-pointer"
                  style={{
                    height: 50,
                    borderRadius: 999,
                    backgroundColor: "var(--t-surface-form)",
                    color: "var(--t-text-primary)",
                    fontSize: 16,
                    fontWeight: "var(--t-emphasis-weight)",
                    border: "none",
                  }}
                >
                  Выбрать другой банк
                </button>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState } from "react";

import { OZON_LABEL } from "@demo/theme/tenant.schema";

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
 * Нажатие на Ozon Банк переводит на `FormaPhoneScreen` (`ozon_rail`),
 * нажатие на любой другой банк открывает экран оплаты по QR-коду (Figma 198:14066).
 */
export function FormaBanksScreen({ onSelectOzon, onBack }: Props) {
  const [qrOpen, setQrOpen] = useState(false);

  return (
    <div
      data-testid="forma-banks"
      className="relative flex h-full w-full flex-col"
      style={{
        backgroundColor: "var(--t-surface-background)",
        color: "var(--t-text-primary)",
        fontFamily: "var(--t-font-family)",
        paddingTop: "var(--cjm-safe-top, 0px)",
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
          aria-label={qrOpen ? "Назад к выбору банка" : "Назад к оформлению заказа"}
          onClick={() => {
            if (qrOpen) {
              setQrOpen(false);
            } else {
              onBack();
            }
          }}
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

      {qrOpen ? (
        <div
          data-testid="sbp-qr-screen"
          className="flex-1 min-h-0 w-full overflow-hidden"
          style={{ backgroundColor: "rgb(28, 38, 63)" }}
        >
          <div className="relative w-full overflow-hidden" style={{ height: 579 }}>
            <img
              src="/cjm/sbp-qr-screen.png"
              alt="Система быстрых платежей"
              className="absolute max-w-none pointer-events-none"
              style={{
                height: "146.11%",
                left: "-0.04%",
                top: "-24.87%",
                width: "100.07%",
              }}
            />
          </div>
        </div>
      ) : (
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
                  setQrOpen(true);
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
      )}
    </div>
  );
}

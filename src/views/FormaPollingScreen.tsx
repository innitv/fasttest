import type { BankPayload } from "@demo/theme/bank-payload";
import { OZON_LABEL } from "@demo/theme/tenant.schema";

interface Props {
  payload: BankPayload;
  onSkipToPaid: () => void;
  onBack: () => void;
}

/**
 * Промежуточный экран проверки статуса оплаты (макет Figma 69:787).
 *
 * Показывается после «Вернуться в магазин» на `forma_checkout` перед
 * финальным экраном подтверждения заказа `PaidConfirmationScreen`.
 */
export function FormaPollingScreen({ payload, onSkipToPaid, onBack }: Props) {
  return (
    <div
      data-testid="forma-polling"
      className="relative flex h-full w-full flex-col"
      style={{
        backgroundColor: "var(--t-surface-background)",
        color: "var(--t-text-primary)",
        fontFamily: "var(--t-font-family)",
        paddingTop: "var(--cjm-safe-top, 0px)",
      }}
    >
      {/* Шапка: круглая кнопка назад + «Проверка оплаты» */}
      <header
        className="flex items-center justify-between shrink-0"
        style={{ height: 48, padding: "0 var(--t-page-padding)" }}
      >
        <button
          type="button"
          aria-label="Назад к заказу"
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
          Проверка оплаты
        </h1>
        <span style={{ width: 36 }} />
      </header>

      {/* Контент */}
      <div
        className="no-scrollbar flex flex-1 min-h-0 flex-col items-center overflow-y-auto"
        style={{
          padding: "56px var(--t-page-padding) 16px",
        }}
      >
        {/* Спиннер вокруг логотипа Ozon Банка */}
        <div
          className="relative flex items-center justify-center shrink-0"
          style={{ width: 80, height: 80 }}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full animate-spin"
            style={{
              border: "3px solid var(--t-surface-divider)",
              borderTopColor: "var(--t-text-primary)",
            }}
          />
          <img
            src="/cjm/ozon-bank.svg"
            alt=""
            aria-hidden="true"
            width={44}
            height={44}
            style={{ width: 44, height: 44, display: "block" }}
          />
        </div>

        <h2
          style={{
            margin: "18px 0 0",
            fontSize: 22,
            fontWeight: "var(--t-title-weight)",
            textAlign: "center",
            color: "var(--t-text-primary)",
          }}
        >
          Подтверждаем оплату
        </h2>
        <p
          style={{
            margin: "8px 0 0",
            fontSize: 14,
            lineHeight: "20px",
            textAlign: "center",
            color: "var(--t-text-muted)",
            maxWidth: 300,
          }}
        >
          Связываемся с Ozon Банком — это займёт пару секунд
        </p>

        {/* Карточка сводки заказа */}
        <div
          className="flex w-full flex-col shrink-0"
          style={{
            marginTop: 32,
            backgroundColor: "var(--t-surface-card)",
            borderRadius: 20,
            padding: "16px 18px",
            gap: 14,
          }}
        >
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 14, color: "var(--t-text-muted)" }}>
              Заказ №4821
            </span>
            <span
              className="tabular-nums"
              style={{
                fontSize: 15,
                fontWeight: "var(--t-emphasis-weight)",
                color: "var(--t-text-primary)",
              }}
            >
              {payload.amount}
            </span>
          </div>

          <div style={{ height: 1, backgroundColor: "var(--t-surface-divider)" }} />

          <div className="flex items-center justify-between">
            <span style={{ fontSize: 14, color: "var(--t-text-muted)" }}>
              Способ оплаты
            </span>
            <span
              style={{
                fontSize: 14,
                fontWeight: "var(--t-emphasis-weight)",
                color: "var(--t-text-primary)",
              }}
            >
              {OZON_LABEL} · A3 Pay
            </span>
          </div>
        </div>

        <p
          style={{
            margin: "16px 0 0",
            fontSize: 13,
            textAlign: "center",
            color: "var(--t-text-muted)",
          }}
        >
          После подтверждения сразу перейдём к заказу
        </p>

        <div className="flex-1 min-h-6" />

        <div className="w-full shrink-0" style={{ paddingBottom: 8 }}>
          <button
            type="button"
            onClick={onSkipToPaid}
            className="flex w-full items-center justify-center cursor-pointer"
            style={{
              height: 50,
              borderRadius: 999,
              backgroundColor: "var(--t-surface-form)",
              color: "var(--t-text-primary)",
              fontSize: 15,
              fontWeight: "var(--t-emphasis-weight)",
              border: "none",
            }}
          >
            Вернуться к заказу
          </button>
        </div>
      </div>
    </div>
  );
}

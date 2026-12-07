import { BankPrimaryButton, CloseCircleButton } from "@demo/components/bank/bank-primitives";
import { BANK_COPY, COPY } from "@demo/content/copy";
import type { BankPayload } from "@demo/theme/bank-payload";
import { OZON_LABEL } from "@demo/theme/tenant.schema";

interface Props {
  payload: BankPayload;
  loading: boolean;
  onPay: () => void;
  onClose: () => void;
}

/**
 * `O-2` — оплата в приложении Ozon Банка (перенесено с макета Figma 1.4).
 *
 * Показывает ДАННЫЕ тенанта (мерчант, сумма) и не читает ни одного его
 * токена `--t-*`: только слой `--bank-*` и `--k-*`.
 */
export function BankPaymentScreen({
  payload,
  loading,
  onPay,
  onClose,
}: Props) {
  const merchantInitial = payload.merchant.trim().slice(0, 1).toUpperCase() || "O";

  return (
    <div
      data-testid="bank-payment"
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{ background: "var(--bank-surface)", fontFamily: "var(--bank-font)" }}
    >
      <span aria-live="assertive" className="sr-only">
        {BANK_COPY.livePayment(payload.amount, payload.merchant)}
      </span>

      {/* ── Шапка банка: квадратный бейдж OZ + «Ozon Банк» и крестик справа ── */}
      <header
        className="relative flex shrink-0 items-center justify-between"
        style={{
          height: "var(--bank-header-h)",
          paddingInline: "var(--bank-page-padding)",
        }}
      >
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex shrink-0 items-center justify-center font-bold"
            style={{
              width: 24,
              height: 24,
              borderRadius: 7,
              background: "var(--bank-primary)",
              color: "var(--bank-on-primary)",
              fontSize: 8,
              letterSpacing: "0.02em",
            }}
          >
            OZ
          </span>
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              lineHeight: 1.4,
              color: "var(--bank-text-primary)",
            }}
          >
            {OZON_LABEL}
          </span>
        </div>

        <div
          className="relative flex items-center justify-center"
          style={{
            width: "var(--k-tap-min)",
            height: "var(--k-tap-min)",
            marginRight: "calc((var(--k-tap-min) - var(--bank-close-d-small)) / -2)",
          }}
        >
          <CloseCircleButton
            label={COPY["a11y.close_no_payment"]}
            onClick={onClose}
            diameter="var(--bank-close-d-small)"
            testId="bank-close-payment"
            tone="dark"
          />
        </div>
      </header>

      {/* ── Основная область: мерчант, сумма, опц. согласие и Ozon Карта ── */}
      <div
        className="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto"
        style={{
          padding: "24px var(--bank-page-padding) 16px",
          gap: 24,
        }}
      >
        {/* Мерчант */}
        <div
          data-testid="merchant-block"
          className="flex shrink-0 flex-col items-center text-center"
          style={{ gap: 6 }}
        >
          <div
            aria-hidden="true"
            className="flex shrink-0 items-center justify-center font-bold"
            style={{
              width: 52,
              height: 52,
              borderRadius: 15,
              background: "var(--bank-text-primary)",
              color: "var(--bank-on-primary)",
              fontSize: 18,
            }}
          >
            {merchantInitial}
          </div>
          <h1
            data-testid="bank-merchant"
            style={{
              margin: 0,
              fontSize: 17,
              fontWeight: 700,
              lineHeight: 1.35,
              color: "var(--bank-text-primary)",
            }}
          >
            {payload.merchant}
          </h1>
          <span
            data-testid="bank-purpose-chip"
            style={{
              fontSize: 13,
              fontWeight: 400,
              lineHeight: 1.4,
              color: "var(--bank-text-secondary)",
            }}
          >
            {payload.paymentPurpose} · Без комиссии
          </span>
        </div>

        {/* Сумма */}
        <div
          data-testid="bank-amount"
          className="shrink-0 tabular-nums"
          style={{
            fontSize: 40,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.8px",
            color: "var(--bank-text-primary)",
          }}
        >
          {payload.amount}
        </div>

        {/* Условия подписки (если платёж рекуррентный) — над картой счёта */}
        {payload.consentNote && (
          <div
            data-testid="bank-consent-note"
            className="flex w-full shrink-0 flex-col"
            style={{
              borderRadius: "var(--bank-radius-account-card)",
              background: "var(--bank-surface-muted)",
              padding: "13px 15px",
              gap: 3,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 400,
                color: "var(--bank-text-secondary)",
              }}
            >
              {COPY["bank.consent_title"]}
            </span>
            <span
              style={{
                fontSize: 14,
                fontWeight: 400,
                lineHeight: 1.35,
                color: "var(--bank-text-primary)",
              }}
            >
              {payload.consentNote}
            </span>
          </div>
        )}

        {/* Синяя градиентная карточка Ozon Карты */}
        <div
          data-testid="account-card"
          className="flex w-full shrink-0 flex-col justify-between"
          style={{
            height: 128,
            borderRadius: 20,
            padding: "18px 20px",
            background:
              "linear-gradient(90deg, var(--bank-primary) 0%, var(--bank-card-gradient-end) 100%)",
            color: "var(--bank-on-primary)",
          }}
        >
          <div className="flex w-full items-start justify-between">
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.02em",
                color: "var(--bank-card-muted)",
              }}
            >
              OZON КАРТА
            </span>
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--bank-on-primary)",
              }}
            >
              •• 4419
            </span>
          </div>

          <div className="flex flex-col" style={{ gap: 2 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 400,
                color: "var(--bank-card-muted)",
              }}
            >
              Доступный баланс
            </span>
            <span
              data-testid="bank-balance"
              className="tabular-nums"
              style={{
                fontSize: 24,
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: "-0.48px",
                color: "var(--bank-on-primary)",
              }}
            >
              {payload.balance}
            </span>
          </div>
        </div>
      </div>

      {/* ── Нижняя панель с кнопкой оплаты и демо-пометкой ── */}
      <div
        className="shrink-0 flex flex-col"
        style={{
          background: "var(--bank-surface)",
          borderTop: "1px solid var(--bank-border)",
          padding: "12px var(--bank-page-padding) calc(10px + env(safe-area-inset-bottom, 0px))",
          gap: 6,
        }}
      >
        <BankPrimaryButton
          label={BANK_COPY.cta(payload.amount)}
          loadingLabel={COPY["bank.cta_loading"]}
          loading={loading}
          onClick={onPay}
          testId="bank-pay-cta"
        />

        <span
          data-testid="bank-demo-note-payment"
          className="text-center"
          style={{
            fontSize: 11,
            fontWeight: 400,
            lineHeight: 1.4,
            color: "var(--bank-text-secondary)",
          }}
        >
          {COPY["bank.demo_note"]}
        </span>
      </div>
    </div>
  );
}

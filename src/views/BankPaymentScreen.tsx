import {
  BankPrimaryButton,
  CloseCircleButton,
  IllustrationSlot,
} from "@demo/components/bank/bank-primitives";
import { BANK_COPY, COPY } from "@demo/content/copy";
import type { BankPayload } from "@demo/theme/bank-payload";

interface Props {
  payload: BankPayload;
  loading: boolean;
  onPay: () => void;
  onClose: () => void;
}

/**
 * `O-2` — оплата в приложении Ozon Банка (макет Figma 178:213 + подтверждение 178:261).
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
      style={{ background: "var(--bank-primary)", fontFamily: "var(--bank-font)" }}
    >
      <span aria-live="assertive" className="sr-only">
        {BANK_COPY.livePayment(payload.amount, payload.merchant)}
      </span>

      {/* ── Синий Hero с двумя 3D-плитками и крестиком ─────────────────── */}
      <div
        data-testid="bank-hero"
        className="relative shrink-0 overflow-hidden"
        style={{
          height: "var(--bank-hero-h)",
          background:
            "radial-gradient(circle 160px at 50% 60%, rgba(255,255,255,0.18), rgba(255,255,255,0) 70%), linear-gradient(180deg, var(--bank-primary) 0%, var(--bank-card-gradient-end) 100%)",
        }}
      >
        {/* Крестик справа сверху */}
        <div
          className="absolute z-10"
          style={{
            top: 12,
            right:
              "calc(var(--bank-page-padding) - (var(--k-tap-min) - var(--bank-close-d-small)) / 2)",
            width: "var(--k-tap-min)",
            height: "var(--k-tap-min)",
          }}
        >
          <CloseCircleButton
            label={COPY["a11y.close_no_payment"]}
            onClick={onClose}
            diameter="var(--bank-close-d-small)"
            testId="bank-close-payment"
          />
        </div>

        {/* Две 3D-плитки по центру */}
        <div className="absolute inset-x-0 bottom-[18px] flex justify-center">
          <IllustrationSlot />
        </div>
      </div>

      {/* ── Белый лист оплаты (наезжает на hero на 18px с радиусом 24px) ── */}
      <div
        data-testid="bank-sheet"
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
        style={{
          marginTop: -18,
          background: "var(--bank-surface)",
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          paddingInline: 20,
        }}
      >
        {/* Верхний блок: мерчант слева, квадратный бейдж справа */}
        <div
          data-testid="merchant-block"
          className="flex shrink-0 items-start justify-between gap-3"
          style={{ paddingTop: 22 }}
        >
          <div className="flex min-w-0 flex-1 flex-col">
            <h1
              data-testid="bank-merchant"
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 700,
                lineHeight: 1.25,
                color: "var(--bank-text-primary)",
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 2,
                overflow: "hidden",
              }}
            >
              {payload.merchant}
            </h1>
            <span
              style={{
                marginTop: 4,
                fontSize: 14,
                fontWeight: 400,
                lineHeight: 1.35,
                color: "var(--bank-text-secondary)",
              }}
            >
              {payload.paymentPurpose}
            </span>
            <span style={{ marginTop: 8 }}>
              <span
                data-testid="bank-purpose-chip"
                className="inline-flex items-center gap-1"
                style={{
                  background: "var(--bank-surface-muted)",
                  color: "var(--bank-text-primary)",
                  borderRadius: 8,
                  padding: "4px 8px 4px 10px",
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                <span>Назначение платежа</span>
                <span aria-hidden="true" style={{ color: "var(--bank-text-secondary)" }}>
                  ›
                </span>
              </span>
            </span>
          </div>

          <div
            aria-hidden="true"
            className="flex shrink-0 items-center justify-center font-bold"
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "var(--bank-text-primary)",
              color: "var(--bank-on-primary)",
              fontSize: 18,
            }}
          >
            {merchantInitial}
          </div>
        </div>

        {/* Сумма и «Без комиссии» */}
        <div className="flex shrink-0 flex-col" style={{ marginTop: 20 }}>
          <span
            data-testid="bank-amount"
            className="tabular-nums"
            style={{
              fontSize: 28,
              fontWeight: 700,
              lineHeight: 1.15,
              color: "var(--bank-text-primary)",
            }}
          >
            {payload.amount}
          </span>
          <span
            style={{
              marginTop: 4,
              fontSize: 13,
              fontWeight: 400,
              color: "var(--bank-text-secondary)",
            }}
          >
            Без комиссии
          </span>
        </div>

        {/* Гибкий разделитель */}
        <div data-testid="flexible-spacer" style={{ flex: "1 1 0", minHeight: 16 }} />

        {/* Условия подписки (если рекуррент) — над карточкой счёта */}
        {payload.consentNote && (
          <div
            data-testid="bank-consent-note"
            className="flex shrink-0 flex-col"
            style={{
              borderRadius: "var(--bank-radius-account-card)",
              background: "var(--bank-surface-muted)",
              padding: "13px 15px",
              marginBottom: 10,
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

        {/* Карточка счёта */}
        <div
          data-testid="account-card"
          className="flex shrink-0 items-center"
          style={{
            height: 64,
            borderRadius: 16,
            background: "var(--bank-surface-muted)",
            paddingInline: 14,
            gap: 12,
          }}
        >
          <span
            aria-hidden="true"
            className="flex shrink-0 items-center justify-center"
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: "var(--bank-surface)",
            }}
          >
            <span
              className="flex items-center justify-center font-bold"
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                background: "var(--bank-primary)",
                color: "var(--bank-on-primary)",
                fontSize: 12,
              }}
            >
              ₽
            </span>
          </span>
          <span className="flex min-w-0 flex-col">
            <span
              style={{
                fontSize: 13,
                fontWeight: 400,
                color: "var(--bank-text-secondary)",
              }}
            >
              {COPY["bank.account_label"]}
            </span>
            <span
              data-testid="bank-balance"
              className="tabular-nums truncate"
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "var(--bank-text-primary)",
              }}
            >
              {payload.balance}
            </span>
          </span>
        </div>

        {/* Кнопка оплаты и демо-пометка */}
        <div className="shrink-0 flex flex-col" style={{ marginTop: 14, gap: 8 }}>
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
              color: "var(--bank-text-secondary)",
            }}
          >
            {COPY["bank.demo_note"]}
          </span>
        </div>

        <div
          className="shrink-0"
          style={{ height: "calc(16px + env(safe-area-inset-bottom, 0px))" }}
        />

        {/* ── Оверлей подтверждения оплаты (макет Figma 178:261) ─────── */}
        {loading && (
          <div
            data-testid="bank-confirm-overlay"
            aria-hidden="true"
            className="absolute inset-0 z-20 flex items-center justify-center"
            style={{
              background: "rgba(0, 0, 0, 0.22)",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
            }}
          >
            <div className="relative flex items-center justify-center" style={{ width: 76, height: 76 }}>
              <div
                className="flex items-center justify-center font-bold"
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 20,
                  background: "var(--bank-text-primary)",
                  color: "var(--bank-on-primary)",
                  fontSize: 30,
                }}
              >
                {merchantInitial}
              </div>
              <span
                className="absolute animate-spin"
                style={{
                  right: -6,
                  bottom: -6,
                  width: 24,
                  height: 24,
                  borderRadius: "9999px",
                  border: "2.5px solid var(--bank-on-primary)",
                  borderTopColor: "transparent",
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { BankPrimaryButton, CloseCircleButton } from "@demo/components/bank/bank-primitives";
import { BANK_COPY, COPY } from "@demo/content/copy";
import type { BankPayload } from "@demo/theme/bank-payload";
import { OZON_LABEL } from "@demo/theme/tenant.schema";

interface Props {
  payload: BankPayload;
  onReturn: () => void;
}

/**
 * `O-3` — успешная оплата в Ozon Банке (макет Figma 178:315).
 *
 * Читает только `--bank-*` и `--k-*` токены (ни одного `--t-*`).
 */
export function BankSuccessScreen({ payload, onReturn }: Props) {
  const merchantInitial = payload.merchant.trim().slice(0, 1).toUpperCase() || "F";

  return (
    <div
      data-testid="bank-success"
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{
        background:
          "radial-gradient(circle 260px at 50% 42%, rgba(199, 249, 184, 0.78) 0%, rgba(199, 249, 184, 0.45) 35%, rgba(199, 249, 184, 0) 100%), linear-gradient(180deg, var(--bank-primary) 0%, var(--bank-gradient-top) 15%, #669eef 45%, #78aafb 100%)",
        color: "var(--bank-on-primary)",
        fontFamily: "var(--bank-font)",
      }}
    >
      <span aria-live="assertive" className="sr-only">
        {BANK_COPY.liveSuccess(payload.amount)}
      </span>

      {/* Шапка: «Ozon Банк» по центру, крестик справа */}
      <div
        data-testid="success-header"
        className="relative flex shrink-0 items-center justify-center"
        style={{ height: "var(--bank-header-h)" }}
      >
        <span
          style={{
            fontSize: 15,
            fontWeight: 500,
            color: "var(--bank-on-primary)",
          }}
        >
          {OZON_LABEL}
        </span>
        <div
          className="absolute top-1/2"
          style={{
            right:
              "calc(var(--bank-page-padding) - (var(--k-tap-min) - var(--bank-close-d-small)) / 2)",
            transform: "translateY(-50%)",
            width: "var(--k-tap-min)",
            height: "var(--k-tap-min)",
          }}
        >
          <CloseCircleButton
            label={COPY["a11y.close"]}
            onClick={onReturn}
            diameter="var(--bank-close-d-small)"
            testId="bank-close-success"
          />
        </div>
      </div>

      {/* Прокручиваемая центральная область: аватар + чек + «Документы» */}
      <div
        data-testid="success-stack"
        className="no-scrollbar relative flex min-h-0 flex-1 flex-col items-center overflow-y-auto"
        tabIndex={0}
        style={{
          overflowX: "hidden",
          paddingBottom: "calc(var(--bank-button-h) + 28px + env(safe-area-inset-bottom, 0px))",
          containerType: "size",
          containerName: "success",
        }}
      >
        <div aria-hidden="true" style={{ flex: "1 1 0", minHeight: 16 }} />

        {/* Аватар мерчанта 72×72 с зелёной галочкой */}
        <div
          data-testid="bank-avatar-success"
          aria-hidden="true"
          className="relative flex shrink-0 items-center justify-center"
          style={{ width: 78, height: 78, zIndex: 1 }}
        >
          <div
            className="flex items-center justify-center font-bold"
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: "var(--bank-text-primary)",
              color: "var(--bank-on-primary)",
              fontSize: 26,
            }}
          >
            {merchantInitial}
          </div>
          <span
            data-testid="bank-success-badge"
            className="absolute flex items-center justify-center rounded-full"
            style={{
              right: 2,
              bottom: 2,
              width: 24,
              height: 24,
              background: "var(--bank-success)",
              border: "2px solid var(--bank-surface)",
              color: "var(--bank-on-primary)",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M2.2 6.3 4.8 8.9 9.8 3.3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>

        {/* Белый чек с полукруглыми вырезами по бокам */}
        <div
          data-testid="receipt-card"
          className="relative flex shrink-0 flex-col items-center"
          style={{
            marginTop: -40,
            width: "calc(100% - 2 * var(--bank-receipt-side-margin))",
            marginInline: "auto",
            paddingTop: 52,
            paddingBottom: 22,
            paddingInline: 16,
            borderRadius: "var(--bank-radius-receipt)",
            background: "var(--bank-surface)",
            color: "var(--bank-text-primary)",
            WebkitMaskImage:
              "radial-gradient(circle 14.5px at 0 var(--bank-receipt-notch-y), transparent 14.5px, #000 15px), radial-gradient(circle 14.5px at 100% var(--bank-receipt-notch-y), transparent 14.5px, #000 15px)",
            maskImage:
              "radial-gradient(circle 14.5px at 0 var(--bank-receipt-notch-y), transparent 14.5px, #000 15px), radial-gradient(circle 14.5px at 100% var(--bank-receipt-notch-y), transparent 14.5px, #000 15px)",
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",
          }}
        >
          <span
            data-testid="bank-success-title"
            style={{ fontSize: 19, fontWeight: 700 }}
          >
            {COPY["bank.success_title"]}
          </span>
          <span
            data-testid="bank-success-amount"
            className="tabular-nums"
            style={{ marginTop: 2, fontSize: 26, fontWeight: 700 }}
          >
            {BANK_COPY.successAmount(payload.amount)}
          </span>

          {/* Линия отрыва */}
          <span aria-hidden="true" style={{ height: 28 }} />
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              top: "calc(var(--bank-receipt-notch-y) - 0.5px)",
              height: 1,
              backgroundImage:
                "repeating-linear-gradient(90deg, color-mix(in srgb, var(--bank-text-secondary) 45%, transparent) 0 1.5px, transparent 1.5px 4px)",
            }}
          />

          {/* Розовый пилл категории */}
          <span
            className="inline-flex items-center gap-1.5"
            style={{
              background: "var(--bank-category-pill)",
              color: "var(--bank-text-primary)",
              borderRadius: 14,
              padding: "5px 12px",
              fontSize: 13,
              fontWeight: 500,
              marginBottom: 8,
            }}
          >
            <span>Одежда и обувь</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15.2 5.2 18.8 8.8M4 20h4l10.6-10.6a1.8 1.8 0 0 0 0-2.6l-1.4-1.4a1.8 1.8 0 0 0-2.6 0L4 16v4Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          <span
            data-testid="bank-success-detail"
            style={{
              fontSize: 14,
              fontWeight: 400,
              color: "var(--bank-text-secondary)",
              textAlign: "center",
            }}
          >
            {payload.merchant}
          </span>
          <span
            data-testid="bank-success-merchant"
            style={{
              marginTop: 4,
              fontSize: 14,
              fontWeight: 600,
              textAlign: "center",
              color: "var(--bank-text-primary)",
            }}
          >
            Оплата через {OZON_LABEL}
          </span>
          <span
            data-testid="bank-demo-note-success"
            style={{
              marginTop: 6,
              fontSize: 11,
              fontWeight: 400,
              color: "var(--bank-text-secondary)",
              textAlign: "center",
            }}
          >
            {COPY["bank.demo_note"]}
          </span>
        </div>

        {/* Одна плитка «Документы» по центру под чеком */}
        <div
          data-testid="docs-tile"
          aria-hidden="true"
          className="flex shrink-0 flex-col items-center"
          style={{ marginTop: 24, gap: 8 }}
        >
          <span
            className="flex items-center justify-center"
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: "var(--bank-surface)",
              color: "var(--bank-primary)",
            }}
          >
            <img src="/cjm/receipt-doc.svg" alt="" width={24} height={24} />
          </span>
          <span style={{ fontSize: 12, fontWeight: 400, color: "var(--bank-on-primary)" }}>
            {COPY["bank.docs_tile"]}
          </span>
        </div>

        <div aria-hidden="true" style={{ flex: "1.2 1 0", minHeight: 12 }} />
      </div>

      {/* Нижняя кнопка «Вернуться в магазин» */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          paddingInline: "var(--bank-page-padding)",
          paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <BankPrimaryButton
          label={payload.returnLabel}
          loadingLabel={payload.returnLabel}
          loading={false}
          onClick={onReturn}
          testId="bank-return-cta"
          height="var(--bank-button-h)"
        />
      </div>
    </div>
  );
}

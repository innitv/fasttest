import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import {
  PrimaryButton,
  STICKY_PANEL_RESERVE,
  StickyCtaPanel,
} from "@demo/components/PrimaryButton";
import { CheckGlyph, SurfaceCard } from "@demo/components/primitives";
import { COPY } from "@demo/content/copy";
import { formatPhoneMask } from "@demo/lib/phone";
import type { BankPayload } from "@demo/theme/bank-payload";
import { OZON_LABEL, type TenantConfig } from "@demo/theme/tenant.schema";
import {
  CJM_CHECKMARK_SPEC,
  CJM_SWAP_IN_SPEC,
  CJM_SWAP_OUT_SPEC,
  cjmBankContentVariants,
} from "./stage-motion";

interface Props {
  tenant: TenantConfig;
  payload: BankPayload;
  phoneDigits?: string;
  startWithPolling?: boolean;
  onRestart: () => void;
}

/**
 * ═══════════════════════════════════════════════════════════════════════
 *  `O-4` — ОБРАТНАЯ СТОРОНА АРХИТЕКТУРНОЙ ГРАНИЦЫ
 *
 *  Экран банка не читает ни одного токена подрядчика. Этот экран не читает
 *  ни одного токена банка: во всём файле нет ни одной переменной `--bank-*`.
 *  Проверяется grep в обе стороны.
 *
 *  Смысл кадра: тема подрядчика вернулась целиком — интеграция не забрала
 *  пользователя себе.
 * ═══════════════════════════════════════════════════════════════════════
 *
 * Метка успеха окрашена в `brand.primary` тенанта, а не в зелёный:
 * зелёный не принадлежит ни одной теме и ввёл бы 26-ю ось темизации.
 * Второй, нецветовой канал смысла — слово «оплачен» в заголовке.
 *
 * Размещение CTA следует оси 20 темы: sticky у `flowwow-like`, в потоке
 * у `uchi-like`. Структура блока сводки различается по оси 1. Это и есть
 * доказательство, что экран собран по осям, а не перекрашен.
 */
export function PaidConfirmationScreen({
  tenant,
  payload,
  phoneDigits,
  startWithPolling = false,
  onRestart,
}: Props) {
  const [phase, setPhase] = useState<"polling" | "success">(
    startWithPolling ? "polling" : "success",
  );

  useEffect(() => {
    if (!startWithPolling) {
      setPhase("success");
      return;
    }
    setPhase("polling");
    const id = window.setTimeout(() => setPhase("success"), 1600);
    return () => window.clearTimeout(id);
  }, [startWithPolling]);

  if (tenant.archetype === "forma_checkout") {
    const receiptPhone =
      phoneDigits && phoneDigits.length === 10
        ? `+7 ${formatPhoneMask(phoneDigits)}`
        : "+7 (999) 012-34-56";

    return (
      <div
        data-testid="paid-confirmation"
        className="relative flex h-full w-full flex-col"
        style={{
          background: "var(--t-surface-background)",
          color: "var(--t-text-primary)",
          fontFamily: "var(--t-font-family)",
        }}
      >
        {/* Единый статичный каркас: шапка и контент плавно подменяются внутри фрейма */}
        <AnimatePresence mode="wait">
          {phase === "polling" ? (
            <m.div
              key="forma-polling-content"
              data-testid="forma-polling"
              variants={cjmBankContentVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={CJM_SWAP_IN_SPEC}
              className="flex h-full w-full flex-col"
            >
              {/* Шапка: Проверка оплаты */}
              <header
                className="flex items-center justify-between shrink-0"
                style={{ height: 48, padding: "0 var(--t-page-padding)" }}
              >
                <button
                  type="button"
                  aria-label="Назад к заказу"
                  onClick={onRestart}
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

              <div
                className="no-scrollbar flex flex-1 min-h-0 flex-col items-center overflow-y-auto"
                style={{
                  padding: "56px var(--t-page-padding) calc(24px + env(safe-area-inset-bottom, 0px))",
                }}
              >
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

                <div className="w-full shrink-0">
                  <button
                    type="button"
                    onClick={() => setPhase("success")}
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
            </m.div>
          ) : (
            <m.div
              key="forma-success-content"
              variants={cjmBankContentVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={CJM_SWAP_OUT_SPEC}
              className="flex h-full w-full flex-col"
            >
              {/* Шапка: FORMA слева, Заказ №4821 по центру, крестик справа */}
              <header
                className="relative flex items-center justify-between shrink-0"
                style={{ height: 48, padding: "0 var(--t-page-padding)" }}
              >
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: "var(--t-title-weight)",
                    color: "var(--t-text-primary)",
                  }}
                >
                  {tenant.display_name}
                </span>
                <span
                  style={{
                    fontSize: 14,
                    color: "var(--t-text-muted)",
                  }}
                >
                  Заказ №4821
                </span>
                <button
                  type="button"
                  aria-label="Закрыть"
                  onClick={onRestart}
                  className="inline-flex items-center justify-center rounded-full cursor-pointer"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: "var(--t-surface-card)",
                    border: "1px solid var(--t-surface-divider)",
                    color: "var(--t-text-primary)",
                    fontSize: 14,
                  }}
                >
                  ✕
                </button>
              </header>

              <div
                className="no-scrollbar flex flex-1 min-h-0 flex-col items-center overflow-y-auto"
                style={{
                  padding: "40px var(--t-page-padding) calc(24px + env(safe-area-inset-bottom, 0px))",
                }}
              >
                {/* Зелёная галочка с мягким ореолом и spring-появлением */}
                <m.div
                  aria-hidden="true"
                  initial={{ scale: 0.72, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={CJM_CHECKMARK_SPEC}
                  className="flex items-center justify-center rounded-full shrink-0"
                  style={{
                    width: 76,
                    height: 76,
                    backgroundColor: "rgba(22, 163, 74, 0.12)",
                  }}
                >
                  <span
                    className="flex items-center justify-center rounded-full"
                    style={{
                      width: 56,
                      height: 56,
                      backgroundColor: "var(--t-surface-positive)",
                      color: "var(--t-brand-on)",
                    }}
                  >
                    <CheckGlyph size={26} />
                  </span>
                </m.div>

                <h1
                  data-testid="paid-title"
                  style={{
                    margin: "16px 0 0",
                    fontSize: 24,
                    fontWeight: "var(--t-title-weight)",
                    textAlign: "center",
                    color: "var(--t-text-primary)",
                  }}
                >
                  Оплата прошла успешно
                </h1>

                <p
                  style={{
                    margin: "8px 0 0",
                    fontSize: 14,
                    lineHeight: "20px",
                    textAlign: "center",
                    color: "var(--t-text-muted)",
                  }}
                >
                  Заказ №4821 оформлен — уже собираем его.
                  <br />
                  Чек отправили на {receiptPhone}
                </p>

                {/* Карточка заказа (155:144) */}
                <div
                  data-testid="paid-summary"
                  className="flex w-full flex-col shrink-0"
                  style={{
                    marginTop: 28,
                    backgroundColor: "var(--t-surface-card)",
                    borderRadius: 20,
                    padding: 16,
                    gap: 14,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src="/cjm/nike-air-max.png"
                      alt="Nike Air Max 90"
                      className="shrink-0 object-cover"
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 12,
                        backgroundColor: "var(--t-surface-form)",
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div
                        className="truncate"
                        style={{
                          fontSize: 15,
                          fontWeight: "var(--t-emphasis-weight)",
                          color: "var(--t-text-primary)",
                        }}
                      >
                        Nike Air Max 90 + Худи
                      </div>
                      <div style={{ fontSize: 13, color: "var(--t-text-muted)", marginTop: 2 }}>
                        2 позиции · 42 RU и L
                      </div>
                    </div>
                    <span
                      className="tabular-nums shrink-0"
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

                  <div className="flex flex-col" style={{ gap: 4 }}>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: "var(--t-emphasis-weight)",
                          color: "var(--t-text-primary)",
                        }}
                      >
                        {payload.summaryDetail}
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: "var(--t-emphasis-weight)",
                          color: "var(--t-surface-positive)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        10:00–18:00
                      </span>
                    </div>
                    <span style={{ fontSize: 12, color: "var(--t-text-muted)" }}>
                      Примерка 15 мин · хранение 5 дней · бесплатно
                    </span>
                  </div>

                  <div style={{ height: 1, backgroundColor: "var(--t-surface-divider)" }} />

                  <div className="flex items-center justify-between gap-2">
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

                <div className="flex-1 min-h-6" />

                <div className="flex w-full flex-col shrink-0" style={{ gap: 10 }}>
                  <PrimaryButton
                    label="Вернуться к заказу"
                    loadingLabel="Вернуться к заказу"
                    state="default"
                    onClick={onRestart}
                    testId="paid-restart-cta"
                  />
                  <button
                    type="button"
                    onClick={onRestart}
                    className="flex items-center justify-center cursor-pointer"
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
                    Скачать чек
                  </button>
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  const sticky = tenant.cta.placement === "sticky";

  const summary =
    tenant.archetype === "cart_checkout" ? (
      // Архетип A: белая full-bleed секция радиусом 20 на сером фоне
      <SurfaceCard
        testId="paid-summary"
        style={{ paddingInline: "var(--t-page-padding)", paddingBlock: "4px" }}
      >
        <div
          className="flex w-full items-center justify-between"
          style={{ minHeight: "var(--t-row-height)", gap: "12px" }}
        >
          <span
            style={{
              fontSize: "var(--t-font-body)",
              fontWeight: "var(--t-label-weight)",
              color: "var(--t-text-primary)",
            }}
          >
            {payload.merchant}
          </span>
          <span
            style={{
              fontSize: "var(--t-font-body)",
              fontWeight: 400,
              color: "var(--t-text-primary)",
              whiteSpace: "nowrap",
            }}
          >
            {payload.summaryDetail}
          </span>
        </div>
      </SurfaceCard>
    ) : (
      // Архетип B: карточек нет — текст на фоне с разделителем сверху
      <div
        data-testid="paid-summary"
        className="flex w-full flex-col"
        style={{ paddingInline: "var(--t-page-padding)" }}
      >
        <span
          aria-hidden="true"
          style={{
            height: "1px",
            width: "100%",
            background: "var(--t-surface-divider)",
            marginBottom: "12px",
          }}
        />
        <span
          style={{
            fontSize: "var(--t-font-body)",
            fontWeight: 400,
            color: "var(--t-text-primary)",
          }}
        >
          {payload.merchant}
        </span>
        <span
          style={{
            marginTop: "2px",
            fontSize: "var(--t-font-caption)",
            color: "var(--t-text-secondary)",
          }}
        >
          {payload.summaryDetail}
        </span>
      </div>
    );

  const cta = (
    <PrimaryButton
      label={COPY["paid.cta"]}
      loadingLabel={COPY["paid.cta"]}
      state="default"
      onClick={onRestart}
      testId="paid-restart-cta"
    />
  );

  return (
    <div
      data-testid="paid-confirmation"
      data-archetype={tenant.archetype}
      className="relative flex h-full w-full flex-col"
    >
      <div
        data-testid="scroll-container"
        className="no-scrollbar relative flex flex-1 flex-col overflow-y-auto"
        style={{ paddingBottom: sticky ? STICKY_PANEL_RESERVE : "24px" }}
      >
        <div
          className="flex flex-col items-center"
          style={{ paddingTop: "132px", paddingInline: "var(--t-page-padding)" }}
        >
          {/* Метка успеха: заливка brand.primary, глиф по автоподбору */}
          <span
            data-testid="success-mark"
            aria-hidden="true"
            className="flex items-center justify-center"
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "9999px",
              background: "var(--t-brand-primary)",
              color: "var(--t-brand-primary-on)",
            }}
          >
            <CheckGlyph size={28} />
          </span>

          <h1
            data-testid="paid-title"
            style={{
              margin: 0,
              marginTop: "20px",
              fontSize: "var(--t-font-h1)",
              fontWeight: 700,
              color: "var(--t-text-primary)",
              textAlign: "center",
              lineHeight: 1.2,
            }}
          >
            {payload.paidTitle}
          </h1>

          <span
            data-testid="paid-amount"
            style={{
              marginTop: "8px",
              fontSize: "24px",
              fontWeight: 700,
              color: "var(--t-text-primary)",
            }}
          >
            {payload.amount}
          </span>

          <p
            style={{
              margin: 0,
              marginTop: "8px",
              maxWidth: "288px",
              fontSize: "var(--t-font-body)",
              fontWeight: 400,
              color: "var(--t-text-primary)",
              textAlign: "center",
              lineHeight: 1.35,
            }}
          >
            {COPY["paid.body"]}
          </p>

          <p
            data-testid="paid-demo-note"
            style={{
              margin: 0,
              marginTop: "16px",
              fontSize: "var(--t-font-caption)",
              color: "var(--t-text-secondary)",
              textAlign: "center",
            }}
          >
            {COPY["paid.demo_note"]}
          </p>
        </div>

        <div style={{ marginTop: "32px" }}>{summary}</div>

        {!sticky && (
          <div
            style={{
              marginTop: "24px",
              paddingInline: "var(--t-page-padding)",
            }}
          >
            {cta}
          </div>
        )}
      </div>

      {sticky && <StickyCtaPanel>{cta}</StickyCtaPanel>}
    </div>
  );
}

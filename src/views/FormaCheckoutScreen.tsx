import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import { PrimaryButton } from "@demo/components/PrimaryButton";
import { formatMoney, resolveCtaLabel } from "@demo/content/copy";
import { FORMA_STAGES } from "@demo/theme/forma-stages";
import { OZON_METHOD_ID } from "@demo/theme/tenant.schema";
import { useFormaStage } from "./FormaStageContext";
import type { ScreenProps } from "./screen-props";
import { SHEET_OVERLAY_SPEC, SHEET_SCRIM_SPEC } from "./stage-motion";

/**
 * Архетип `forma_checkout` — FORMA V2 на общих рельсах `fasttest`.
 *
 * Экран читает только токены `--t-*` (проверяется `check:theme`), анимации
 * шторки и пуша — общий слой (`stage-motion.ts` и `ScreenHost.tsx`).
 */
export function FormaCheckoutScreen({
  tenant,
  selectedMethod,
  onSelectMethod,
  ctaState,
  ctaLoadingLabel,
  ctaSentLabel,
  onCta,
  onSelectAmount,
}: ScreenProps) {
  const [sneakerQty, setSneakerQty] = useState(1);
  const [hoodieQty, setHoodieQty] = useState(1);
  const [promoApplied, setPromoApplied] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const formaStage = useFormaStage();
  const lastSheetSignalRef = useRef(0);

  const itemsCount = sneakerQty + hoodieQty;
  const fullPrice = sneakerQty * 799000 + hoodieQty * 350000;
  const promoDiscount = promoApplied ? 50000 : 0;
  const payable = Math.max(0, sneakerQty * 599000 + hoodieQty * 350000 - promoDiscount);
  const discount = fullPrice - payable;

  useEffect(() => {
    onSelectAmount?.(payable);
  }, [onSelectAmount, payable]);

  useEffect(() => {
    const signal = formaStage?.openPaymentSheetSignal ?? 0;
    if (signal > 0 && signal !== lastSheetSignalRef.current) {
      lastSheetSignalRef.current = signal;
      if (selectedMethod !== OZON_METHOD_ID) {
        onSelectMethod(OZON_METHOD_ID);
      }
      setSheetOpen(true);
    }
  }, [formaStage?.openPaymentSheetSignal, onSelectMethod, selectedMethod]);

  const activeMethod =
    tenant.payment_list.methods.find((m) => m.id === selectedMethod) ??
    tenant.payment_list.methods[0];

  const ctaLabel = resolveCtaLabel(tenant.cta.label, tenant.cta.include_amount, payable);

  return (
    <div
      className="relative flex h-full w-full flex-col"
      style={{
        backgroundColor: "var(--t-surface-background)",
        color: "var(--t-text-primary)",
        fontFamily: "var(--t-font-family)",
        paddingTop: "var(--cjm-safe-top, 0px)",
      }}
    >
      {/* Шапка */}
      <header
        className="flex items-center justify-between shrink-0"
        style={{ height: 48, padding: "0 var(--t-page-padding)" }}
      >
        <span
          className="inline-flex items-center justify-center rounded-full"
          style={{
            width: 36,
            height: 36,
            backgroundColor: "var(--t-surface-card)",
            color: "var(--t-text-primary)",
            fontSize: 18,
          }}
          aria-hidden="true"
        >
          ‹
        </span>
        <h1
          style={{
            fontSize: "var(--t-font-h1)",
            fontWeight: "var(--t-title-weight)",
            margin: 0,
          }}
        >
          {tenant.content.title}
        </h1>
        {formaStage && formaStage.showMobileMenu !== false ? (
          <button
            type="button"
            aria-label="Сценарии и этапы"
            onClick={() => setMenuOpen(true)}
            className="inline-flex items-center justify-center rounded-full cursor-pointer"
            style={{
              width: 36,
              height: 36,
              backgroundColor: "var(--t-surface-card)",
              color: "var(--t-text-primary)",
              fontSize: 16,
            }}
          >
            ☰
          </button>
        ) : (
          <span style={{ width: 36 }} />
        )}
      </header>

      {/* Скролл-контент */}
      <div
        data-testid="scroll-container"
        className="no-scrollbar relative flex-1 min-h-0 overflow-y-auto flex flex-col"
        style={{
          padding: "6px var(--t-page-padding) 16px",
          gap: "var(--t-block-gap)",
        }}
      >
        {/* Блок 1 · Самовывоз */}
        <section
          className="flex items-center justify-between"
          style={{
            backgroundColor: "var(--t-surface-card)",
            borderRadius: "var(--t-radius-card)",
            padding: "12px 14px",
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex items-center justify-center shrink-0"
              style={{
                width: 36,
                height: 36,
                borderRadius: "var(--t-radius-chip)",
                backgroundColor: "var(--t-brand-primary)",
                color: "var(--t-brand-on)",
                fontWeight: "var(--t-title-weight)",
                fontSize: 14,
              }}
            >
              F
            </div>
            <div className="min-w-0">
              <div
                className="truncate"
                style={{ fontSize: 14, fontWeight: "var(--t-emphasis-weight)" }}
              >
                Самовывоз · FORMA Store
              </div>
              <div
                className="truncate"
                style={{ fontSize: 12, color: "var(--t-text-muted)" }}
              >
                Тверская, 18 · Примерка 15 мин
              </div>
            </div>
          </div>
          <span style={{ color: "var(--t-text-muted)", fontSize: 16 }}>›</span>
        </section>

        {/* Блок 2 · Состав заказа */}
        <section
          className="flex flex-col"
          style={{
            backgroundColor: "var(--t-surface-card)",
            borderRadius: "var(--t-radius-card)",
            padding: 14,
            gap: 10,
          }}
        >
          <div
            className="flex items-center justify-between"
            style={{ fontSize: 12, color: "var(--t-text-muted)" }}
          >
            <span>Состав заказа</span>
            <span>{itemsCount} позиции</span>
          </div>

          <div className="flex items-center gap-3">
            <img
              src="/cjm/nike-air-max.png"
              alt="Nike Air Max 90"
              className="shrink-0 object-cover"
              style={{
                width: 48,
                height: 48,
                borderRadius: "var(--t-radius-chip)",
                backgroundColor: "var(--t-surface-form)",
              }}
            />
            <div className="flex-1 min-w-0">
              <div
                className="truncate"
                style={{ fontSize: 13, fontWeight: "var(--t-emphasis-weight)" }}
              >
                Nike Air Max 90 · 42 RU
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 tabular-nums">
                <span style={{ fontSize: 13, fontWeight: "var(--t-title-weight)" }}>
                  {formatMoney(599000)}
                </span>
                <span
                  className="line-through"
                  style={{ fontSize: 12, color: "var(--t-text-muted)" }}
                >
                  {formatMoney(799000)}
                </span>
              </div>
            </div>
            <div
              className="flex items-center gap-2 px-2 shrink-0 tabular-nums"
              style={{
                height: 32,
                borderRadius: "var(--t-radius-control)",
                backgroundColor: "var(--t-surface-form)",
                fontSize: 13,
                fontWeight: "var(--t-emphasis-weight)",
              }}
            >
              <button
                type="button"
                aria-label="Уменьшить Nike Air Max 90"
                onClick={() => setSneakerQty((q) => Math.max(1, q - 1))}
                style={{ color: "var(--t-text-secondary)", minWidth: 20 }}
              >
                −
              </button>
              <span>{sneakerQty}</span>
              <button
                type="button"
                aria-label="Увеличить Nike Air Max 90"
                onClick={() => setSneakerQty((q) => Math.min(5, q + 1))}
                style={{ color: "var(--t-text-primary)", minWidth: 20 }}
              >
                +
              </button>
            </div>
          </div>

          <div style={{ height: 1, backgroundColor: "var(--t-surface-divider)" }} />

          <div className="flex items-center gap-3">
            <img
              src="/cjm/hoodie-heavyweight.png"
              alt="Худи Heavyweight"
              className="shrink-0 object-cover"
              style={{
                width: 48,
                height: 48,
                borderRadius: "var(--t-radius-chip)",
                backgroundColor: "var(--t-surface-form)",
              }}
            />
            <div className="flex-1 min-w-0">
              <div
                className="truncate"
                style={{ fontSize: 13, fontWeight: "var(--t-emphasis-weight)" }}
              >
                Худи Heavyweight · L
              </div>
              <div
                className="mt-0.5 tabular-nums"
                style={{ fontSize: 13, fontWeight: "var(--t-title-weight)" }}
              >
                {formatMoney(350000)}
              </div>
            </div>
            <div
              className="flex items-center gap-2 px-2 shrink-0 tabular-nums"
              style={{
                height: 32,
                borderRadius: "var(--t-radius-control)",
                backgroundColor: "var(--t-surface-form)",
                fontSize: 13,
                fontWeight: "var(--t-emphasis-weight)",
              }}
            >
              <button
                type="button"
                aria-label="Уменьшить Худи Heavyweight"
                onClick={() => setHoodieQty((q) => Math.max(0, q - 1))}
                style={{ color: "var(--t-text-secondary)", minWidth: 20 }}
              >
                −
              </button>
              <span>{hoodieQty}</span>
              <button
                type="button"
                aria-label="Увеличить Худи Heavyweight"
                onClick={() => setHoodieQty((q) => Math.min(5, q + 1))}
                style={{ color: "var(--t-text-primary)", minWidth: 20 }}
              >
                +
              </button>
            </div>
          </div>
        </section>

        {/* Блок 3 · Способ оплаты (открывает шторку) */}
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="flex flex-col text-left cursor-pointer"
          style={{
            backgroundColor: "var(--t-surface-card)",
            borderRadius: "var(--t-radius-card)",
            padding: "12px 14px",
            gap: 10,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 500, color: "var(--t-text-muted)" }}>
            {tenant.payment_list.section_title}
          </span>
          <div className="flex items-center justify-between w-full gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {activeMethod?.logo_src && (
                <img
                  src={activeMethod.logo_src}
                  alt=""
                  className="shrink-0"
                  style={{ width: 38, height: 38 }}
                />
              )}
              <div className="min-w-0">
                <div
                  className="truncate"
                  style={{ fontSize: 14, fontWeight: "var(--t-emphasis-weight)" }}
                >
                  {activeMethod?.label}
                </div>
                {activeMethod?.caption && (
                  <div
                    className="truncate"
                    style={{ fontSize: 12, color: "var(--t-text-muted)" }}
                  >
                    {activeMethod.caption}
                  </div>
                )}
              </div>
            </div>
            <span style={{ color: "var(--t-text-muted)", fontSize: 16 }}>›</span>
          </div>
        </button>

        {/* Блок 4 · Промокод */}
        <button
          type="button"
          onClick={() => setPromoApplied((v) => !v)}
          className="flex items-center justify-between text-left cursor-pointer"
          style={{
            backgroundColor: "var(--t-surface-card)",
            borderRadius: "var(--t-radius-card)",
            padding: "11px 14px",
          }}
        >
          <div className="flex items-center gap-3">
            <img src="/cjm/promo.svg" alt="" style={{ width: 32, height: 32 }} />
            <span style={{ fontSize: 14, fontWeight: "var(--t-label-weight)" }}>
              {promoApplied ? "Промокод FORMA500 · −500 ₽" : "Промокод или баллы"}
            </span>
          </div>
          {promoApplied ? (
            <span
              style={{
                fontSize: 13,
                fontWeight: "var(--t-emphasis-weight)",
                color: "var(--t-surface-positive)",
              }}
            >
              ✓
            </span>
          ) : (
            <span style={{ color: "var(--t-text-muted)", fontSize: 16 }}>›</span>
          )}
        </button>

        {/* Блок 5 · Итого */}
        <section
          className="flex flex-col tabular-nums"
          style={{
            backgroundColor: "var(--t-surface-card)",
            borderRadius: "var(--t-radius-card)",
            padding: 14,
            gap: 8,
            fontSize: 13,
          }}
        >
          <div className="flex justify-between" style={{ color: "var(--t-text-muted)" }}>
            <span>Товары ({itemsCount})</span>
            <span>{formatMoney(fullPrice)}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--t-text-muted)" }}>Скидка на товары</span>
            <span
              style={{
                color: "var(--t-surface-positive)",
                fontWeight: "var(--t-label-weight)",
              }}
            >
              −{formatMoney(discount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--t-text-muted)" }}>Доставка в магазин</span>
            <span
              style={{
                color: "var(--t-surface-positive)",
                fontWeight: "var(--t-label-weight)",
              }}
            >
              Бесплатно
            </span>
          </div>
          <div style={{ height: 1, backgroundColor: "var(--t-surface-divider)", margin: "2px 0" }} />
          <div
            className="flex justify-between items-center"
            style={{ fontSize: 15, fontWeight: "var(--t-title-weight)" }}
          >
            <span>Итого</span>
            <span>{formatMoney(payable)}</span>
          </div>
        </section>
      </div>

      {/* Закреплённый низ */}
      <footer
        className="shrink-0 flex flex-col gap-2"
        style={{
          padding: "8px var(--t-page-padding) calc(16px + var(--cjm-safe-bottom, 0px))",
          backgroundColor: "var(--t-surface-background)",
        }}
      >
        <PrimaryButton
          label={ctaLabel}
          state={ctaState}
          loadingLabel={ctaLoadingLabel}
          sentLabel={ctaSentLabel}
          onClick={onCta}
        />
        <p
          className="text-center"
          style={{ fontSize: 11, color: "var(--t-text-muted)", margin: 0 }}
        >
          Нажимая «Оплатить», вы соглашаетесь с условиями возврата
        </p>
      </footer>

      {/* Шторка выбора способа оплаты (затемнение и лист — соседи в DOM) */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <m.div
              key="forma-sheet-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={SHEET_SCRIM_SPEC}
              onClick={() => setSheetOpen(false)}
              className="absolute inset-0 z-30"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
            />
            <m.div
              key="forma-sheet-body"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={SHEET_OVERLAY_SPEC}
              className="absolute inset-x-0 bottom-0 z-40 flex flex-col gap-3.5"
              style={{
                backgroundColor: "var(--t-surface-background)",
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                padding: "8px 16px calc(20px + var(--cjm-safe-bottom, 0px))",
              }}
            >
              <div
                className="self-center rounded-full"
                style={{
                  width: 36,
                  height: 4,
                  backgroundColor: "var(--t-text-muted)",
                  opacity: 0.45,
                }}
              />
              <div className="flex items-center justify-between">
                <h2
                  style={{
                    fontSize: 18,
                    fontWeight: "var(--t-title-weight)",
                    margin: 0,
                  }}
                >
                  Способ оплаты
                </h2>
                <button
                  type="button"
                  aria-label="Закрыть"
                  onClick={() => setSheetOpen(false)}
                  className="inline-flex items-center justify-center rounded-full cursor-pointer"
                  style={{
                    width: 32,
                    height: 32,
                    backgroundColor: "var(--t-surface-card)",
                    color: "var(--t-text-primary)",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-col" style={{ gap: 10 }}>
                {tenant.payment_list.methods.map((method) => {
                  const active = method.id === selectedMethod;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        onSelectMethod(method.id);
                      }}
                      className="flex items-center justify-between gap-3 text-left cursor-pointer"
                      style={{
                        minHeight: 66,
                        padding: "15px 14px",
                        borderRadius: 16,
                        backgroundColor: "var(--t-surface-card)",
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {method.logo_src && (
                          <img
                            src={method.logo_src}
                            alt=""
                            className="shrink-0"
                            style={{ width: 36, height: 36, borderRadius: 10 }}
                          />
                        )}
                        <div className="min-w-0 flex-1 flex flex-col" style={{ gap: 2 }}>
                          <div
                            style={{
                              fontSize: 14,
                              lineHeight: "17px",
                              fontWeight: "var(--t-emphasis-weight)",
                              color: "var(--t-text-primary)",
                              whiteSpace: "pre-line",
                            }}
                          >
                            {method.label}
                          </div>
                          {method.caption && (
                            <div
                              style={{
                                fontSize: 12,
                                lineHeight: "15px",
                                color: "var(--t-text-muted)",
                              }}
                            >
                              {method.caption}
                            </div>
                          )}
                        </div>
                      </div>
                      <span
                        className="inline-flex items-center justify-center rounded-full shrink-0"
                        style={{
                          width: 22,
                          height: 22,
                          backgroundColor: active
                            ? "var(--t-brand-primary)"
                            : "var(--t-surface-card)",
                          border: active
                            ? "none"
                            : "1.5px solid var(--t-surface-border)",
                        }}
                      >
                        {active && (
                          <span
                            className="rounded-full"
                            style={{
                              width: 8,
                              height: 8,
                              backgroundColor: "var(--t-brand-primary-on)",
                            }}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: 10 }}>
                <PrimaryButton
                  label="Продолжить"
                  loadingLabel="Продолжить"
                  state="default"
                  onClick={() => setSheetOpen(false)}
                />
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>

      {/* Бургер-меню переключения 5 этапов CJM на мобиле */}
      <AnimatePresence>
        {menuOpen && formaStage && (
          <>
            <m.div
              key="forma-menu-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={SHEET_SCRIM_SPEC}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 z-30"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
            />
            <m.div
              key="forma-menu-body"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={SHEET_OVERLAY_SPEC}
              className="absolute inset-x-0 bottom-0 z-40 flex flex-col gap-3"
              style={{
                backgroundColor: "var(--t-surface-card)",
                borderTopLeftRadius: "var(--t-radius-sheet)",
                borderTopRightRadius: "var(--t-radius-sheet)",
                padding: "12px 20px 28px",
              }}
            >
              <div
                className="self-center rounded-full"
                style={{
                  width: 36,
                  height: 4,
                  backgroundColor: "var(--t-surface-border)",
                }}
              />
              <div className="flex items-center justify-between">
                <h2
                  style={{
                    fontSize: 18,
                    fontWeight: "var(--t-title-weight)",
                    margin: 0,
                  }}
                >
                  Этапы CJM
                </h2>
                <button
                  type="button"
                  aria-label="Закрыть меню"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center rounded-full cursor-pointer"
                  style={{
                    width: 32,
                    height: 32,
                    backgroundColor: "var(--t-surface-form)",
                    color: "var(--t-text-primary)",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-col" style={{ gap: 8 }}>
                {FORMA_STAGES.map((s) => {
                  const active = s.id === formaStage.stageId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        formaStage.onSelectStage(s.id);
                        setMenuOpen(false);
                      }}
                      className="flex items-center justify-between gap-3 text-left cursor-pointer"
                      style={{
                        padding: "10px 14px",
                        borderRadius: "var(--t-radius-card)",
                        backgroundColor: active
                          ? "var(--t-surface-form)"
                          : "var(--t-surface-card)",
                        border: active
                          ? "1.5px solid var(--t-brand-primary)"
                          : "1px solid var(--t-surface-border)",
                      }}
                    >
                      <div className="min-w-0">
                        <div
                          className="truncate"
                          style={{
                            fontSize: 14,
                            fontWeight: "var(--t-emphasis-weight)",
                            color: "var(--t-text-primary)",
                          }}
                        >
                          {s.short}
                        </div>
                        <div
                          className="truncate"
                          style={{ fontSize: 12, color: "var(--t-text-muted)" }}
                        >
                          {s.title}
                        </div>
                      </div>
                      {active && (
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: "var(--t-brand-primary)",
                          }}
                        >
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {formaStage.stageId === 4 && (
                <button
                  type="button"
                  onClick={() => {
                    formaStage.onToggleRepeat();
                    setMenuOpen(false);
                  }}
                  className="w-full cursor-pointer"
                  style={{
                    height: 44,
                    borderRadius: "var(--t-radius-control)",
                    backgroundColor: "var(--t-surface-form)",
                    color: "var(--t-text-primary)",
                    fontSize: 14,
                    fontWeight: "var(--t-emphasis-weight)",
                  }}
                >
                  {formaStage.isRepeatVisit
                    ? "Переключить на 1-й визит (+5% кешбэк)"
                    : "Переключить на 2-й визит (без промо)"}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  formaStage.onReset();
                  setMenuOpen(false);
                }}
                className="w-full cursor-pointer"
                style={{
                  height: 44,
                  borderRadius: "var(--t-radius-control)",
                  backgroundColor: "var(--t-brand-primary)",
                  color: "var(--t-brand-on)",
                  fontSize: 14,
                  fontWeight: "var(--t-emphasis-weight)",
                }}
              >
                Сбросить сценарий
              </button>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

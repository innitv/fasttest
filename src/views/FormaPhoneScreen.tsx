import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import { PrimaryButton, type ButtonState } from "@demo/components/PrimaryButton";
import { COPY, formatMoney } from "@demo/content/copy";
import { formatPhoneMask, normalizePhoneDigits } from "@demo/lib/phone";
import { focusWithoutScroll } from "@demo/lib/scroll-safety";
import type { TenantConfig } from "@demo/theme/tenant.schema";
import type { PhoneGateSlot } from "./screen-props";
import { SHEET_OVERLAY_SPEC, SHEET_SCRIM_SPEC } from "./stage-motion";

interface Props {
  tenant: TenantConfig;
  ctaState: ButtonState;
  ctaLoadingLabel: string;
  ctaSentLabel: string;
  onCta: () => void;
  onBack: () => void;
  onOpenBank?: () => void;
  onEditPhone?: () => void;
  onResendPush?: () => void;
  phoneGate: PhoneGateSlot | null;
  amountKopecks?: number;
}

/**
 * Второй экран для `forma_checkout` (`ozon_rail` — макет Figma 69:191 + 69:263 + 81:250).
 */
export function FormaPhoneScreen({
  tenant,
  ctaState,
  ctaLoadingLabel,
  ctaSentLabel,
  onCta,
  onBack,
  onOpenBank,
  onEditPhone,
  onResendPush,
  phoneGate,
  amountKopecks,
}: Props) {
  const { content } = tenant;
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [resendSec, setResendSec] = useState(25);
  const payable = amountKopecks ?? content.totals.sum - content.totals.discount;
  const ctaLabel = tenant.cta.include_amount
    ? `Продолжить · ${formatMoney(payable)}`
    : "Продолжить";

  const pushSent = ctaState === "sent";
  const error = phoneGate?.error ?? null;
  const inlineError = error === "empty" || error === "incomplete";
  const notClientOpen = error === "not_client";
  const digits = phoneGate?.digits ?? "";
  const formattedPhone = digits
    ? `+7 ${formatPhoneMask(digits)}`
    : "+7 (999) 000-00-00";

  useEffect(() => {
    if (phoneGate && phoneGate.focusSignal > 0) {
      focusWithoutScroll(inputRef.current);
    }
  }, [phoneGate]);

  useEffect(() => {
    if (!pushSent) {
      setResendSec(25);
      return;
    }
    const id = window.setInterval(() => {
      setResendSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [pushSent]);

  const hintText =
    error === "empty"
      ? COPY["phone.error.empty"]
      : error === "incomplete"
        ? COPY["phone.error.incomplete"]
        : "Списание только после подтверждения в банке";

  return (
    <div
      className="relative flex h-full w-full flex-col"
      style={{
        backgroundColor: "var(--t-surface-background)",
        color: "var(--t-text-primary)",
        fontFamily: "var(--t-font-family)",
      }}
    >
      {/* Шапка: круглая кнопка назад + «Оплата по номеру» */}
      <header
        className="flex items-center justify-between shrink-0"
        style={{ height: 48, padding: "0 var(--t-page-padding)" }}
      >
        <button
          type="button"
          data-testid="ozon-rail-back"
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
          Оплата по номеру
        </h1>
        <span style={{ width: 36 }} />
      </header>

      {/* Контент: карточка банка + карточка ввода/подтверждения + статус пуша */}
      <div
        data-testid="scroll-container"
        className="no-scrollbar relative flex-1 min-h-0 overflow-y-auto flex flex-col"
        style={{
          padding: "12px var(--t-page-padding) 16px",
          gap: 12,
        }}
      >
        {/* Карточка контекста банка (96:398 / 106:155) */}
        <div
          className="flex items-center shrink-0"
          style={{
            height: 64,
            padding: "0 14px",
            gap: 12,
            backgroundColor: "var(--t-surface-card)",
            borderRadius: 18,
          }}
        >
          <img
            src="/cjm/ozon-bank.svg"
            alt=""
            aria-hidden="true"
            width={36}
            height={36}
            style={{ width: 36, height: 36, flexShrink: 0, display: "block" }}
          />
          <div className="flex min-w-0 flex-col" style={{ gap: 2 }}>
            <span
              className="truncate"
              style={{
                fontSize: 14,
                fontWeight: "var(--t-emphasis-weight)",
                color: "var(--t-text-primary)",
              }}
            >
              A3 Pay · Ozon Банк
            </span>
            <span
              className="truncate"
              style={{
                fontSize: 12,
                color: "var(--t-text-muted)",
              }}
            >
              {pushSent
                ? `Счёт на ${formatMoney(payable)} отправлен`
                : "Подтверждение в приложении банка"}
            </span>
          </div>
        </div>

        {/* Карточка номера телефона (ввод 96:405 или подтверждён 106:162) */}
        {phoneGate && (
          <div
            data-testid="phone-gate"
            className="flex flex-col shrink-0"
            style={{
              backgroundColor: "var(--t-surface-card)",
              borderRadius: 18,
              padding: "14px 16px",
              gap: pushSent ? 10 : 8,
            }}
          >
            <div className="flex items-center justify-between">
              <label
                htmlFor={pushSent ? undefined : "phone-input"}
                style={{
                  fontSize: 13,
                  fontWeight: "var(--t-emphasis-weight)",
                  color: "var(--t-text-muted)",
                }}
              >
                Номер телефона в Ozon Банке
              </label>
              {pushSent && onEditPhone && (
                <button
                  type="button"
                  onClick={onEditPhone}
                  className="cursor-pointer"
                  style={{
                    fontSize: 13,
                    fontWeight: "var(--t-emphasis-weight)",
                    color: "var(--t-text-primary)",
                    background: "none",
                    border: "none",
                    padding: 0,
                  }}
                >
                  Изменить
                </button>
              )}
            </div>

            {pushSent ? (
              <div
                data-testid="phone-confirmed-value"
                className="flex items-center justify-between"
                style={{
                  height: 46,
                  padding: "0 12px 0 14px",
                  borderRadius: 12,
                  backgroundColor: "var(--t-surface-form)",
                }}
              >
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 16,
                    fontWeight: "var(--t-emphasis-weight)",
                    color: "var(--t-text-primary)",
                  }}
                >
                  {formattedPhone}
                </span>
                <img src="/cjm/lock.svg" alt="" width={16} height={16} />
              </div>
            ) : (
              <>
                <div
                  data-testid="phone-field"
                  className="flex items-center justify-between"
                  style={{
                    height: 48,
                    padding: "0 12px 0 14px",
                    borderRadius: 12,
                    backgroundColor: "var(--t-surface-form)",
                    border: inlineError
                      ? "1.5px solid var(--t-surface-field-error)"
                      : focused
                        ? "1.5px solid var(--t-focus-ring)"
                        : "1.5px solid transparent",
                    gap: 6,
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      fontSize: 17,
                      fontWeight: "var(--t-emphasis-weight)",
                      color: "var(--t-text-primary)",
                    }}
                  >
                    +7
                  </span>
                  <input
                    ref={inputRef}
                    id="phone-input"
                    data-testid="phone-input"
                    type="text"
                    inputMode="tel"
                    enterKeyHint="done"
                    autoComplete="off"
                    readOnly={phoneGate.checking}
                    value={formatPhoneMask(digits)}
                    placeholder="(999) 000-00-00"
                    aria-label="Номер телефона в Ozon Банке"
                    aria-describedby="phone-message"
                    aria-invalid={error ? true : undefined}
                    onChange={(e) => phoneGate.onChange(normalizePhoneDigits(e.target.value))}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        phoneGate.onSubmit();
                      }
                    }}
                    className="min-w-0 flex-1 bg-transparent tabular-nums"
                    style={{
                      fontSize: 17,
                      fontWeight: "var(--t-emphasis-weight)",
                      color: "var(--t-text-primary)",
                      border: "none",
                      outline: "none",
                    }}
                  />
                  {digits.length > 0 && !phoneGate.checking && (
                    <button
                      type="button"
                      aria-label="Очистить номер"
                      onClick={() => {
                        phoneGate.onChange("");
                        focusWithoutScroll(inputRef.current);
                      }}
                      className="inline-flex items-center justify-center rounded-full shrink-0 cursor-pointer"
                      style={{
                        width: 24,
                        height: 24,
                        backgroundColor: "var(--t-surface-divider)",
                        color: "var(--t-text-muted)",
                        fontSize: 11,
                        border: "none",
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <span
                  id="phone-message"
                  role={inlineError ? "alert" : undefined}
                  style={{
                    fontSize: 12,
                    color: inlineError ? "var(--t-surface-field-error)" : "var(--t-text-muted)",
                  }}
                >
                  {hintText}
                </span>
              </>
            )}
          </div>
        )}

        {/* Статус «Пуш отправлен в Ozon Банк» (106:171) + «Оплатить другим способом» (114:116) */}
        {pushSent && (
          <>
            <div
              data-testid="push-status-card"
              className="flex flex-col shrink-0"
              style={{
                backgroundColor: "var(--t-surface-card)",
                borderRadius: 18,
                padding: "14px 16px",
                gap: 6,
              }}
            >
              <div className="flex items-center" style={{ gap: 10 }}>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center rounded-full shrink-0"
                  style={{
                    width: 22,
                    height: 22,
                    backgroundColor: "rgba(22, 163, 74, 0.14)",
                    color: "var(--t-surface-positive)",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  ✓
                </span>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: "var(--t-emphasis-weight)",
                    color: "var(--t-text-primary)",
                  }}
                >
                  Пуш отправлен в Ozon Банк
                </span>
              </div>
              <p
                style={{
                  fontSize: 12,
                  lineHeight: 1.4,
                  color: "var(--t-text-muted)",
                  margin: 0,
                }}
              >
                Нажмите на уведомление сверху или откройте приложение банка, чтобы подтвердить
                оплату.
              </p>
            </div>

            <button
              type="button"
              onClick={onBack}
              className="flex items-center justify-center shrink-0 cursor-pointer"
              style={{
                height: 46,
                borderRadius: 16,
                background: "transparent",
                border: "none",
                color: "var(--t-text-primary)",
                fontSize: 14,
                fontWeight: "var(--t-emphasis-weight)",
              }}
            >
              Оплатить другим способом
            </button>
          </>
        )}

        <div className="flex-1 min-h-4" />

        {/* Нижние кнопки: до пуша — Продолжить + Выбрать другой способ; после — Открыть Ozon Банк + Повтор */}
        {pushSent ? (
          <div className="flex flex-col shrink-0" style={{ gap: 10, paddingBottom: 8 }}>
            <PrimaryButton
              label="Открыть Ozon Банк"
              state="default"
              loadingLabel=""
              onClick={() => onOpenBank?.()}
            />
            <button
              type="button"
              disabled={resendSec > 0}
              onClick={() => {
                setResendSec(25);
                onResendPush?.();
              }}
              className="flex items-center justify-center cursor-pointer disabled:cursor-default"
              style={{
                height: 50,
                borderRadius: 999,
                backgroundColor: "var(--t-surface-form)",
                color: resendSec > 0 ? "var(--t-text-muted)" : "var(--t-text-primary)",
                fontSize: 16,
                fontWeight: "var(--t-emphasis-weight)",
                border: "none",
              }}
            >
              {resendSec > 0
                ? `Отправить пуш повторно (0:${String(resendSec).padStart(2, "0")})`
                : "Отправить пуш повторно"}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 shrink-0" style={{ paddingBottom: 8 }}>
            <PrimaryButton
              label={ctaLabel}
              state={ctaState}
              loadingLabel={ctaLoadingLabel}
              sentLabel={ctaSentLabel}
              onClick={onCta}
            />
            <button
              type="button"
              onClick={onBack}
              className="flex items-center justify-center cursor-pointer"
              style={{
                height: 44,
                borderRadius: 999,
                background: "transparent",
                border: "none",
                color: "var(--t-text-primary)",
                fontSize: 14,
                fontWeight: "var(--t-emphasis-weight)",
              }}
            >
              Выбрать другой способ оплаты
            </button>
          </div>
        )}
      </div>

      {/* Шторка ошибки «Счёт в Ozon Банке не найден» (макет Figma 81:250) */}
      <AnimatePresence>
        {notClientOpen && phoneGate && (
          <>
            <m.div
              key="forma-error-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={SHEET_SCRIM_SPEC}
              onClick={() => phoneGate.onChange("")}
              className="absolute inset-0 z-30"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}
            />
            <m.div
              key="forma-error-sheet"
              data-testid="forma-not-client-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="forma-not-client-title"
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
                  src="/cjm/alert-red.svg"
                  alt=""
                  width={48}
                  height={48}
                  style={{ width: 48, height: 48, flexShrink: 0, display: "block" }}
                />
                <button
                  type="button"
                  aria-label="Закрыть"
                  onClick={() => phoneGate.onChange("")}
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
                id="forma-not-client-title"
                style={{
                  fontSize: 20,
                  fontWeight: "var(--t-title-weight)",
                  color: "var(--t-text-primary)",
                  margin: "14px 0 0",
                  lineHeight: 1.25,
                }}
              >
                Счёт в Ozon Банке не найден
              </h2>
              <p
                style={{
                  fontSize: 14,
                  lineHeight: 1.4,
                  color: "var(--t-text-muted)",
                  margin: "8px 0 22px",
                }}
              >
                К номеру {formattedPhone} не привязан счёт. Выберите другой способ — товары в
                корзине сохранятся.
              </p>

              <div className="flex flex-col" style={{ gap: 10 }}>
                <PrimaryButton
                  label={`Оплатить через СБП · ${formatMoney(payable)}`}
                  state="default"
                  loadingLabel=""
                  onClick={onBack}
                />
                <button
                  type="button"
                  onClick={() => phoneGate.onChange("")}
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
                  Ввести другой номер
                </button>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

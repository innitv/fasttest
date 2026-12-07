import type { TenantConfig } from "./tenant.schema";

export type FormaStageId = 1 | 2 | 3 | 4 | 5;

export interface FormaStageMeta {
  id: FormaStageId;
  short: string;
  title: string;
  metric: string;
  hypothesis: string;
  trap: string;
}

export const FORMA_STAGES: FormaStageMeta[] = [
  {
    id: 1,
    short: "Этап 1 · Якорь",
    title: "Пилот с банком-якорем (Ozon Банк)",
    metric: "Share Shift внутри сегмента клиентов Ozon Банка",
    hypothesis:
      "Готовы ли клиенты Ozon Банка платить через A3 Pay в 2 клика вместо СБП и карты?",
    trap: "Ошибка «неправильного знаменателя»: нельзя делить на всех покупателей (4% «любимый» банк у Ozon против 57% у Топ-4).",
  },
  {
    id: 2,
    short: "Этап 2 · Ценность",
    title: "Тест чистой ценности (без имени банка)",
    metric: "CTR метода от всех покупателей магазина",
    hypothesis:
      "Выберут ли метод ради удобства «по телефону в 1 клик без карты», даже без логотипа банка?",
    trap: "Страх перед незнакомым методом снимается спокойным копирайтом доверия и переходом по пушу.",
  },
  {
    id: 3,
    short: "Этап 3 · Лист ожидания",
    title: "Замер спроса на неподключённые банки",
    metric: "Intent Data (число кликов по банкам «Скоро»)",
    hypothesis:
      "Сколько трафика и выручки теряем из-за нехватки Сбера, Т-Банка, ВТБ и Альфы?",
    trap: "«Разочарованный трафик»: ограничиваем тест 1–2 неделями и даём мгновенный fallback на Ozon Банк или СБП.",
  },
  {
    id: 4,
    short: "Этап 4 · Промо",
    title: "Финансовый стимул и проверка Retention",
    metric: "Adoption (1-я оплата) + Retention (2–3 визит без скидки)",
    hypothesis:
      "Сколько стоит преодоление привычки СБП/карты за счёт части экономии на комиссии?",
    trap: "«Промо-игла»: успех меряем не первой скидкой, а повторной оплатой без бейджа (переключите на 2-й визит).",
  },
  {
    id: 5,
    short: "Этап 5 · Мультибанк",
    title: "Подключение 2–4+ банков и синергия",
    metric: "Share of Checkout «До / После» + естественный контроль Ozon",
    hypothesis:
      "Даёт ли появление Т-Банка и Альфы нелинейный скачок доверия и доли чекаута?",
    trap: "Сезонность у мерчанта отсекается сравнением скачка нового банка с фоновой группой Ozon Банка.",
  },
];

export function applyFormaStage(
  base: TenantConfig,
  stageId: FormaStageId,
  isRepeatVisit: boolean,
): TenantConfig {
  const clone: TenantConfig = structuredClone(base);

  if (stageId === 1) {
    clone.payment_list.default_selected = "sbp";
  } else if (stageId === 2) {
    clone.ozon.label = "По телефону · В 1 клик";
    clone.payment_list.default_selected = "ozon";
    clone.payment_list.methods = clone.payment_list.methods.map((m) =>
      m.id === "ozon"
        ? {
            ...m,
            label: "По телефону · В 1 клик",
            caption: "Без ввода карты · подтверждение в банке",
          }
        : m,
    );
  } else if (stageId === 3) {
    clone.ozon.label = "A3 Pay · Выбрать банк";
    clone.payment_list.default_selected = "ozon";
    clone.payment_list.methods = [
      {
        id: "ozon",
        label: "Ozon Банк",
        caption: "Работает сейчас · по номеру телефона",
        logo: "slot",
        logo_src: "/cjm/banks/ozon.svg",
        logo_src_extra: [],
        amount: null,
        row_action: "select",
      },
      {
        id: "sbp",
        label: "СБП",
        caption: "Другие банки — скоро",
        logo: "slot",
        logo_src: "/cjm/sbp.svg",
        logo_src_extra: [],
        amount: null,
        row_action: "select",
      },
      {
        id: "card",
        label: "Картой онлайн",
        caption: "Visa, Mastercard, МИР",
        logo: "slot",
        logo_src: "/cjm/card.svg",
        logo_src_extra: [],
        amount: null,
        row_action: "select",
      },
    ];
  } else if (stageId === 4) {
    clone.payment_list.default_selected = "ozon";
    clone.payment_list.methods = clone.payment_list.methods.map((m) =>
      m.id === "ozon"
        ? {
            ...m,
            caption: isRepeatVisit
              ? "По номеру телефона · без ввода карты"
              : "По номеру телефона · +5% кешбэк (+475 ₽)",
          }
        : m,
    );
  } else if (stageId === 5) {
    clone.payment_list.default_selected = "ozon";
    clone.payment_list.methods = clone.payment_list.methods.map((m) =>
      m.id === "ozon"
        ? {
            ...m,
            label: "A3 Pay · Своим банком",
            caption: "Ozon Банк · Т-Банк · Альфа-Банк",
          }
        : m,
    );
  }

  return clone;
}

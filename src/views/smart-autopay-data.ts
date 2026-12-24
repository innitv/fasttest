export type AutopayScreen = "list" | "categories" | "setup" | "how_it_works" | "success";

export interface AutopayCategory {
  id: string;
  label: string;
  bg: string;
  icon: "phone" | "home" | "wifi" | "tax" | "car" | "book" | "game" | "gift";
  available?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  hasOfferLink?: boolean;
}

export interface SmartAutopayRule {
  title: string;
  text: string;
}

export const SERVICE_NAME = "Умный автоплатеж";

export const SERVICE_DESCRIPTION =
  "Умный автоплатеж автоматически пополняет счет на 30 дней вперед. Система сама рассчитывает необходимую сумму, учитывая ваш текущий баланс, тариф, подписки и посуточные услуги, а также добавляет резерв 20 ₽.";

export const LIMIT_EXPLANATION =
  "Чтобы не было лишних пополнений, установите лимит на месяц. Если сумма списания превысит лимит, операция не пройдёт (код ошибки 160), а уведомление направит оператор.";

export const AUTOPAY_CATEGORIES: readonly AutopayCategory[] = [
  { id: "mobile", label: "Мобильная связь", bg: "#D8CCF4", icon: "phone", available: true },
  { id: "utilities", label: "Коммунальные платежи", bg: "#EFE09E", icon: "home" },
  { id: "internet", label: "Интернет, ТВ, телефония", bg: "#AED6CB", icon: "wifi" },
  { id: "taxes", label: "Налоги, штрафы, госплатежи", bg: "#E7CBB7", icon: "tax" },
  { id: "transport", label: "Транспорт и парковки", bg: "#BAE09D", icon: "car" },
  { id: "education", label: "Детские сады, школы, вузы", bg: "#DFC8C8", icon: "book" },
  { id: "games", label: "Онлайн-игры и сервисы", bg: "#B2C8E4", icon: "game" },
  { id: "gifts", label: "Подарочные сертификаты", bg: "#B3CEDC", icon: "gift" },
];

export const SMART_AUTOPAY_RULES: readonly SmartAutopayRule[] = [
  {
    title: "Если скоро есть платежи и денег не хватает",
    text: "Умный автоплатёж пополнит счёт на сумму запланированных трат и добавит сверху 20 ₽ на непредвиденные расходы.",
  },
  {
    title: "Если платежей нет или денег хватает",
    text: "Никаких списаний не произойдёт. Система просто дождётся следующей проверки.",
  },
  {
    title: "Если баланс сейчас отрицательный",
    text: "Умный автоплатёж сразу пополнит его и выведет из блокировки.",
  },
  {
    title: "Чтобы не было лишних пополнений",
    text: "Можно установить лимит, чтобы не списывалось больше указанной суммы.",
  },
];

export const SMART_AUTOPAY_FAQ: readonly FaqItem[] = [
  {
    id: "how",
    question: "Как работает умный автоплатеж?",
    answer:
      "Система автоматически пополняет баланс с указанного источника средств, чтобы хватило на плановые списания по тарифу и другим услугам. Также функция выводит счёт из блокировки, если баланс ушёл в минус.",
  },
  {
    id: "calc",
    question: "Как рассчитывается сумма пополнения?",
    answer:
      "Учитываются текущий баланс, абонентская плата по тарифу, подключённые подписки и посуточные услуги на 30 дней вперёд, а также добавляется резерв 20 ₽.",
  },
  {
    id: "limit",
    question: "Что будет, если сумма превысит месячный лимит?",
    answer:
      "Списания не произойдёт: при превышении лимита передаётся код ошибки 160, а уведомление направляется клиенту на стороне МегаФона.",
  },
  {
    id: "tariff",
    question: "А если изменится тариф или отключатся услуги?",
    answer:
      "Размер автоплатежа обновится автоматически — отключённые услуги больше не будут учитываться при пополнении баланса.",
  },
  {
    id: "offer",
    question: "Где можно прочитать условия?",
    answer:
      "Подключение Умного автоплатежа подразумевает согласие с условиями оферты оператора, они размещены ",
    hasOfferLink: true,
  },
];

export const SAMPLE_CHARGES = [
  { title: "Списание", date: "19 августа", tag: "Оплата мобильной связи", amount: "600 ₽" },
  { title: "Списание", date: "21 августа", tag: "Оплата подписки на музыку", amount: "200 ₽" },
  { title: "Списание", date: "25 августа", tag: "Оплата онлайн-кинотеатра", amount: "200 ₽" },
] as const;

import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

/**
 * Статическая проверка архитектурной границы темы.
 *
 * `HandoffOverlay` — наш экран, а не экран подрядчика. Он не имеет права
 * читать ни один токен `tenant.json`. Проверка ищет в файле любое упоминание
 * слоя `--t-*` и любой импорт из `theme/`.
 *
 * Запуск: yarn check:theme  (или node tests/theme-boundary.check.mjs)
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const target = path.resolve(here, "../src/components/HandoffOverlay.tsx");
const source = readFileSync(target, "utf8");

const failures = [];

const tokenMatches = source.match(/--t-[a-z0-9-]+/g);
if (tokenMatches) {
  failures.push(
    `Найдены токены темы подрядчика: ${[...new Set(tokenMatches)].join(", ")}`,
  );
}

const themeImports = source.match(/from\s+"[^"]*theme\/[^"]*"/g);
if (themeImports) {
  failures.push(`Найдены импорты из theme/: ${themeImports.join(", ")}`);
}

if (/tenant/i.test(source.replace(/подрядчик\w*/gi, ""))) {
  const lines = source
    .split("\n")
    .map((line, index) => [index + 1, line])
    .filter(([, line]) => /tenant/i.test(line) && !line.trimStart().startsWith("*"));
  if (lines.length > 0) {
    failures.push(
      `Найдены упоминания tenant вне комментариев: ${lines
        .map(([n]) => `строка ${n}`)
        .join(", ")}`,
    );
  }
}

/**
 * ── Двусторонняя граница темы после расширения флоу ───────────────────
 *
 * Экраны банка (`O-1`…`O-3`, баннер `O-0`) не читают ни одного токена
 * подрядчика; экран возврата (`O-4`) не читает ни одного токена банка.
 * Проверка идёт в ОБЕ стороны — иначе достаточно один раз перепутать
 * направление, и демо перестанет показывать смену айдентики.
 */
const BANK_SOURCES = [
  ...readdirSync(path.resolve(here, "../src/components/bank")).map((file) =>
    path.resolve(here, "../src/components/bank", file),
  ),
  path.resolve(here, "../src/views/BankSplashScreen.tsx"),
  path.resolve(here, "../src/views/BankPaymentScreen.tsx"),
  path.resolve(here, "../src/views/BankSuccessScreen.tsx"),
];

for (const file of BANK_SOURCES) {
  if (!/\.tsx?$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  const tenantTokens = text.match(/--t-[a-z0-9-]+/g);
  if (tenantTokens) {
    failures.push(
      `${path.basename(file)}: токены темы подрядчика на экране банка — ${[
        ...new Set(tenantTokens),
      ].join(", ")}`,
    );
  }
}

/*
 * ── Гарнитура банка ───────────────────────────────────────────────────
 *
 * Прежняя проверка ловила только ТОКЕНЫ, а шрифт приходил на экраны банка
 * НАСЛЕДОВАНИЕМ от рамки телефона, где стоит `--t-font-family`. Формально
 * граница держалась — ни одного `--t-*` в файлах банка не было, — а по
 * факту один и тот же экран выходил в четырёх гарнитурах: системной у
 * Flowwow, скруглённой у Uchi, гротеске у ВОРОХ, моноширинной у ПАДЛ ХАБ.
 * Поэтому корень каждого экрана банка обязан ЗАДАВАТЬ свою гарнитуру, а
 * не полагаться на каскад.
 */
const BANK_ROOTS = [
  path.resolve(here, "../src/views/BankSplashScreen.tsx"),
  path.resolve(here, "../src/views/BankPaymentScreen.tsx"),
  path.resolve(here, "../src/views/BankSuccessScreen.tsx"),
  path.resolve(here, "../src/components/bank/PushBanner.tsx"),
];
for (const file of BANK_ROOTS) {
  const text = readFileSync(file, "utf8");
  if (!text.includes("var(--bank-font)")) {
    failures.push(
      `${path.basename(file)}: корень экрана банка не задаёт var(--bank-font) — гарнитура утечёт из темы подрядчика по каскаду`,
    );
  }
}

const paidFile = path.resolve(here, "../src/views/PaidConfirmationScreen.tsx");
const paidText = readFileSync(paidFile, "utf8");
const bankTokens = paidText.match(/--bank-[a-z0-9-]+/g);
if (bankTokens) {
  failures.push(
    `PaidConfirmationScreen.tsx: токены банка на экране подрядчика — ${[
      ...new Set(bankTokens),
    ].join(", ")}`,
  );
}

/**
 * Блок проверки телефона живёт НА ЭКРАНЕ ПОДРЯДЧИКА, до смены айдентики:
 * читает тему подрядчика и не содержит ни одного токена банка. Поле, синее
 * посреди корзины, украло бы момент смены языка интерфейса за два шага до него.
 */
const PHONE_SOURCES = [
  path.resolve(here, "../src/components/PhoneGateBlock.tsx"),
  path.resolve(here, "../src/lib/phone.ts"),
];
for (const file of PHONE_SOURCES) {
  const text = readFileSync(file, "utf8");
  const phoneBankTokens = text.match(/--bank-[a-z0-9-]+/g);
  if (phoneBankTokens) {
    failures.push(
      `${path.basename(file)}: токены банка в блоке проверки телефона — ${[
        ...new Set(phoneBankTokens),
      ].join(", ")}`,
    );
  }
}

/**
 * ── Написание бренда: граница по РОЛИ УЗЛА, не по подстроке ───────────
 *
 * Строчное «ozon банк» допустимо только внутри `BankWordmark` — он слот
 * графического ассета, а не текстовый узел. Исключение привязано к файлу
 * компонента-слота: список разрешённых подстрок начал бы пропускать
 * опечатки в обычном тексте.
 */
const WORDMARK_SLOT = path.resolve(
  here,
  "../src/components/bank/BankWordmark.tsx",
);
const FORBIDDEN_SPELLINGS = [
  "ozon банк",
  "Озон Банк",
  "Ozon Bank",
  "Ozone Bank",
  "OZON БАНК",
];

const allSources = [];
for (const dir of ["../src/components", "../src/components/bank", "../src/views", "../src/content"]) {
  const abs = path.resolve(here, dir);
  for (const file of readdirSync(abs)) {
    const full = path.resolve(abs, file);
    if (/\.tsx?$/.test(file)) allSources.push(full);
  }
}

for (const file of allSources) {
  if (file === WORDMARK_SLOT) continue; // слот ассета — исключение по роли
  const text = readFileSync(file, "utf8");
  for (const spelling of FORBIDDEN_SPELLINGS) {
    if (text.includes(spelling)) {
      failures.push(
        `${path.basename(file)}: запрещённое написание бренда «${spelling}» вне слота BankWordmark`,
      );
    }
  }
}

const wordmarkText = readFileSync(WORDMARK_SLOT, "utf8");
if (!wordmarkText.includes('aria-hidden="true"')) {
  failures.push("BankWordmark: графика логотипа не помечена aria-hidden");
}
if (!wordmarkText.includes('a11y.bank_logo')) {
  failures.push("BankWordmark: отсутствует визуально скрытая метка «Ozon Банк»");
}

/**
 * Гигиена токенов: ни один компонент экрана подрядчика не содержит зашитых
 * цветов. Исключения — наши собственные поверхности, которые тему подрядчика
 * не читают по определению.
 */
const OUR_SURFACES = new Set([
  "HandoffOverlay.tsx",
  "ConfigErrorView.tsx",
  "LauncherView.tsx",
  "StubView.tsx",
  // Самостоятельный интерактивный прототип CJM (/cjm, /forma-banks, /ndflka-banks): не использует тему подрядчика.
  "A3CjmApp.tsx",
  "FormaBanksCjmApp.tsx",
  "NdflkaBanksCjmApp.tsx",
  "CjmPhoneShell.tsx",
  "CjmStagePresetsCard.tsx",
  "CjmShowcaseLayout.tsx",
  "SmartAutopayCjmApp.tsx",
  "SmartAutopayPhoneViews.tsx",
  "smart-autopay-data.ts",
  // Экраны банка — наша сторона: собственный слой `--bank-*`, тему
  // подрядчика не читают. Донорский градиент задан стопами в файле.
  "BankSuccessScreen.tsx",
  /*
   * Домашний экран устройства — третья сторона, системная: обои, плитки
   * приложений и док принадлежат телефону, а не подрядчику и не банку.
   * Палитра объявлена в файле как `--os-*` и заливки плиток — по той же
   * причине, что донорский градиент у экрана успеха: это КАРТИНКА
   * системного окружения, а не поверхность, темизируемая подрядчиком.
   *
   * Из темы экран читает ровно два токена — цвет и контрастную краску
   * плитки подрядчика (`--t-brand-primary`, `--t-brand-primary-on`): знак
   * приложения на чужом экране обязан быть его цвета.
   */
  "HomeScreen.tsx",
  /*
   * Фирменный знак A3 Pay: цвета частей — часть САМОГО ЗНАКА, а не
   * оформление экрана. Их нельзя ни подставить из темы, ни поправить под
   * контраст: перекрашенный логотип — уже не логотип. Палитра перенесена
   * из брендового репозитория вместе с геометрией и там же является
   * источником правды.
   */
  "BrandMarkAssembly.tsx",
]);

const scanDirs = [
  path.resolve(here, "../src/components"),
  path.resolve(here, "../src/components/bank"),
  path.resolve(here, "../src/views"),
];

const hardcoded = [];
for (const dir of scanDirs) {
  for (const file of readdirSync(dir)) {
    if (!/\.tsx?$/.test(file) || OUR_SURFACES.has(file)) continue;
    const text = readFileSync(path.join(dir, file), "utf8");
    text.split("\n").forEach((line, index) => {
      const match = line.match(/#[0-9A-Fa-f]{3,8}\b/);
      if (match) hardcoded.push(`${file}:${index + 1} → ${match[0]}`);
    });
  }
}
if (hardcoded.length > 0) {
  failures.push(`Зашитые цвета в компонентах экранов: ${hardcoded.join(", ")}`);
}

/*
 * ── Токен, который читает экран, ОБЪЯВЛЕН слоем темы ─────────────────
 *
 * Неизвестная переменная в CSS не ошибка: свойство просто не применяется,
 * и текст наследует цвет страницы. Так кнопка НДФЛки вышла с чёрной
 * надписью вместо белой — экран читал `--t-brand-on-primary`, а слой
 * отдаёт `--t-brand-on` (`FIXES.md`, баг 24). Ни сборка, ни типизация, ни
 * проверки выше этого не видят: они сторожат НАПРАВЛЕНИЕ обращения, а не
 * существование имени.
 *
 * Фолбэк `var(--t-link, var(--t-text-primary))` законен и разбирается: оба
 * имени проверяются по отдельности.
 */
const themeSource = readFileSync(
  path.resolve(here, "../src/theme/build-theme.ts"),
  "utf8",
);
const declared = new Set(
  [...themeSource.matchAll(/vars\["(--t-[a-z0-9-]+)"\]/g)].map((m) => m[1]),
);
/*
 * Часть токенов объявляется не литералом, а по ключу РОЛИ:
 * vars[`--t-${role.key}`] и vars[`--t-${role.key}-on`]. Имена таких ролей
 * перечислены тут же списком объектов `{ key: "accent", … }`, поэтому
 * собираются и они — иначе проверка объявила бы несуществующим токен,
 * который слой исправно отдаёт.
 */
const roleKeys = [...themeSource.matchAll(/[\s{,]key:\s*"([a-z0-9-]+)"/g)].map((m) => m[1]);
for (const m of themeSource.matchAll(/vars\[`--t-\$\{[\w.]+\}([a-z-]*)`\]/g)) {
  for (const key of roleKeys) declared.add(`--t-${key}${m[1]}`);
}
// Шкала демо (`--k-*`) и собственные переменные компонентов объявляются в
// styles.css — здесь проверяются только токены темы.
const styles = readFileSync(path.resolve(here, "../src/styles.css"), "utf8");
for (const m of styles.matchAll(/(--t-[a-z0-9-]+)\s*:/g)) declared.add(m[1]);

const unknownTokens = [];
for (const dir of scanDirs) {
  for (const file of readdirSync(dir)) {
    if (!/\.tsx?$/.test(file)) continue;
    const text = readFileSync(path.join(dir, file), "utf8");
    text.split("\n").forEach((line, index) => {
      for (const m of line.matchAll(/var\((--t-[a-z0-9-]+)/g)) {
        if (!declared.has(m[1])) {
          unknownTokens.push(`${file}:${index + 1} → ${m[1]}`);
        }
      }
    });
  }
}
if (unknownTokens.length > 0) {
  failures.push(
    `Токены, которых build-theme не отдаёт: ${unknownTokens.join(", ")}. ` +
      "Опечатка в имени не ломает сборку — цвет молча наследуется (FIXES.md, баг 24).",
  );
}

if (failures.length > 0) {
  console.error("theme-boundary: ПРОВАЛ");
  failures.forEach((item) => console.error(`  - ${item}`));
  process.exit(1);
}

console.log(
  "theme-boundary: пройдено\n" +
    "  - HandoffOverlay не читает ни одного токена tenant.json\n" +
    "  - экраны банка не содержат ни одной переменной --t-*\n" +
    "  - PaidConfirmation не содержит ни одной переменной --bank-*\n" +
    "  - строчное написание бренда встречается только внутри слота BankWordmark\n" +
    "  - зашитых цветов в компонентах экранов подрядчика нет\n" +
    "  - каждый токен --t-*, который читают экраны, объявлен слоем темы",
);

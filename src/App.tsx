import { lazy, Suspense, useEffect, useMemo, useState } from "react";

import { buildTheme, logDiagnostics } from "@demo/theme/build-theme";
import { applyFormaStage, type FormaStageId } from "@demo/theme/forma-stages";
import { FormaStageContext } from "@demo/views/FormaStageContext";
import {
  loadTenant,
  TenantLoadError,
  type LoadedTenant,
  type LoadFailure,
} from "@demo/theme/tenant-loader";
import { tenantSchema, type TenantConfig } from "@demo/theme/tenant.schema";
import { useTenantFontFace } from "@demo/theme/useTenantFontFace";
import { ConfigErrorView } from "@demo/views/ConfigErrorView";
import { LauncherView } from "@demo/views/LauncherView";
import { StubView } from "@demo/views/StubView";
import { ScreenHost } from "@demo/views/ScreenHost";
import { parseStage, type DemoStage } from "@demo/views/demo-flow";
import { FORCED_STATES, type ForcedState } from "@demo/views/screen-props";

/**
 * Лёгкий роутер. Никакой презентации: только разбор адреса, загрузка темы
 * и выбор поверхности — экран, ошибка конфига или нейтральная заглушка.
 *
 * Адресация — по пути. Каждому подрядчику отдаётся ПРЯМАЯ ссылка на его
 * флоу; лаунчера со списком тем в проде нет, чтобы один подрядчик не узнал
 * о другом. Путь задаёт тему и архетип, query может уточнить состояние
 * (`?stage=`, `?state=`, `?a11y=`).
 */

/** Прямые ссылки подрядчиков: путь → тема + архетип. */
const PATH_ROUTES: Record<string, { tenant: string; archetype: TenantConfig["archetype"] }> = {
  "/flowwow": { tenant: "flowwow-like", archetype: "cart_checkout" },
  "/uchi": { tenant: "uchi-like", archetype: "subscription_payment" },
  "/voroh": { tenant: "voroh", archetype: "ticket_checkout" },
  "/voroh-light": { tenant: "voroh-light", archetype: "ticket_checkout" },
  "/monochrome": { tenant: "monochrome", archetype: "store_checkout" },
  "/padlhub": { tenant: "padlhub", archetype: "plan_sheet" },
  "/yes-atlas": { tenant: "yes-atlas", archetype: "plan_sheet" },
  "/rml": { tenant: "rml", archetype: "order_steps" },
  "/hval": { tenant: "hval", archetype: "slot_delivery" },
  "/bombbar": { tenant: "bombbar", archetype: "bonus_checkout" },
  "/mybox": { tenant: "mybox", archetype: "pickup_checkout" },
  "/tripster": { tenant: "tripster", archetype: "order_prepay" },
  "/ewa": { tenant: "ewa", archetype: "carrier_delivery" },
  "/plus": { tenant: "yandex-plus", archetype: "subscription_bind" },
  "/a3pay": { tenant: "a3pay", archetype: "subscription_card" },
  "/onlinetours": { tenant: "onlinetours", archetype: "booking_payment" },
  "/ndflka": { tenant: "ndflka", archetype: "order_tracker" },
  "/autoteka": { tenant: "autoteka", archetype: "warranty_checkout" },
  "/forma": { tenant: "forma", archetype: "forma_checkout" },
};

/**
 * Страница со списком всех демо — по неугадываемому пути.
 *
 * До 2026-09-06 она собиралась только в dev. Решением владельца поставляется
 * и в прод: ему нужна одна ссылка, чтобы показывать демо с телефона. Правило
 * при этом не ослаблено — корень и любой неизвестный путь по-прежнему отдают
 * заглушку, и подрядчик, получивший свою ссылку, списка не увидит.
 */
const LAUNCHER_PATH = "/__launcher";
const CJM_PATH = "/cjm";
const FORMA_BANKS_PATH = "/forma-banks";
const NDFLKA_BANKS_PATH = "/ndflka-banks";
const SMART_AUTOPAY_PATH = "/smart-autopay";
const A3CjmApp = lazy(() =>
  import("@demo/views/A3CjmApp").then((m) => ({ default: m.A3CjmApp })),
);
const FormaBanksCjmApp = lazy(() =>
  import("@demo/views/FormaBanksCjmApp").then((m) => ({
    default: m.FormaBanksCjmApp,
  })),
);
const NdflkaBanksCjmApp = lazy(() =>
  import("@demo/views/NdflkaBanksCjmApp").then((m) => ({
    default: m.NdflkaBanksCjmApp,
  })),
);
const SmartAutopayCjmApp = lazy(() =>
  import("@demo/views/SmartAutopayCjmApp").then((m) => ({
    default: m.SmartAutopayCjmApp,
  })),
);

export function App() {
  const search = typeof window === "undefined" ? "" : window.location.search;
  const pathname = typeof window === "undefined" ? "/" : window.location.pathname;

  /*
   * Разбор адреса синхронен, а вот тема приезжает отдельным чанком: в бандле
   * лежала одна общая пачка из четырнадцати, из которых подрядчику нужна
   * ровно одна. Отсюда состояние: до первого ответа — `loading`, и это
   * ПУСТОЙ экран, а не спиннер (см. рендер ниже).
   */
  const [route, setRoute] = useState<Route>({ kind: "loading" });
  const [formaStageId, setFormaStageId] = useState<FormaStageId>(1);
  const [formaRepeat, setFormaRepeat] = useState(false);
  const [formaResetKey, setFormaResetKey] = useState(0);

  const effectiveTheme = useMemo(() => {
    if (route.kind !== "screen") return null;
    if (route.theme.tenant.tenant_id !== "forma") return route.theme;
    return buildTheme(applyFormaStage(route.theme.tenant, formaStageId, formaRepeat));
  }, [route, formaStageId, formaRepeat]);
  useEffect(() => {
    let cancelled = false;
    resolveRoute(pathname, search).then((next) => {
      if (!cancelled) setRoute(next);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname, search]);

  // Диагностика печатается вне рендера: каждая коррекция обязана быть
  // записана ровно один раз, а не по разу на проход рендера.
  useEffect(() => {
    if (route.kind === "screen") {
      logDiagnostics(route.theme.tenant.tenant_id, route.theme.diagnostics);
    } else if (route.kind === "error") {
      logDiagnostics(route.failure.slug ?? "unknown", route.failure.diagnostics);
    }
  }, [route]);

  /*
   * Гарнитуры донора. `@font-face` обязан жить в документе, а не на элементе
   * -контейнере темы: правило описывает шрифт для всей страницы и на инлайн
   * -стилях не выражается вовсе. Узел снимается при смене темы — иначе
   * описания разных подрядчиков копились бы в head одной сессии.
   */
  const fontFaceCss = route.kind === "screen" ? route.theme.fontFaceCss : null;
  useTenantFontFace(fontFaceCss);

  /*
   * Пока тема не приехала — пустая поверхность в цвет страницы. Спиннер на
   * десяток миллисекунд читался бы как «демо тормозит», а белая вспышка — как
   * мигание; заглушка демо (`StubView`) здесь тоже неверна, она сообщает
   * «такой ссылки нет».
   */
  if (route.kind === "loading") return <div style={{ minHeight: "100vh" }} />;

  if (route.kind === "launcher") {
    /*
     * Список приходит ИЗ ТОЙ ЖЕ константы, что и маршрутизация: страница со
     * ссылками не может разойтись с тем, что реально открывается.
     */
    return (
      <LauncherView
        routes={Object.entries(PATH_ROUTES).map(([path, route]) => ({
          path,
          tenant: route.tenant,
        }))}
      />
    );
  }
  if (route.kind === "cjm") {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
        <A3CjmApp />
      </Suspense>
    );
  }
  if (route.kind === "forma_banks") {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
        <FormaBanksCjmApp />
      </Suspense>
    );
  }
  if (route.kind === "ndflka_banks") {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
        <NdflkaBanksCjmApp />
      </Suspense>
    );
  }
  if (route.kind === "smart_autopay") {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
        <SmartAutopayCjmApp />
      </Suspense>
    );
  }
  if (route.kind === "stub") return <StubView />;
  if (route.kind === "error") {
    return (
      <ConfigErrorView
        diagnostics={route.failure.diagnostics}
        source={route.failure.source}
        slug={route.failure.slug}
      />
    );
  }

  const activeTheme = effectiveTheme ?? route.theme;

  if (activeTheme.tenant.tenant_id === "forma") {
    return (
      <FormaStageContext.Provider
        value={{
          stageId: formaStageId,
          isRepeatVisit: formaRepeat,
          onSelectStage: (next) => {
            setFormaStageId(next);
            setFormaRepeat(false);
            setFormaResetKey((k) => k + 1);
          },
          onToggleRepeat: () => {
            setFormaRepeat((v) => !v);
            setFormaResetKey((k) => k + 1);
          },
          onReset: () => setFormaResetKey((k) => k + 1),
        }}
      >
        <ScreenHost
          key={`forma-${formaStageId}-${formaRepeat}-${formaResetKey}`}
          theme={activeTheme}
          forcedState={route.forcedState}
          showHandoff={route.showHandoff}
          initialStage={route.initialStage}
          bankSelectFirst={route.bankSelectFirst}
        />
      </FormaStageContext.Provider>
    );
  }

  return (
    <ScreenHost
      theme={activeTheme}
      forcedState={route.forcedState}
      showHandoff={route.showHandoff}
      initialStage={route.initialStage}
    />
  );
}

type Route =
  | { kind: "loading" }
  | { kind: "launcher" }
  | { kind: "cjm" }
  | { kind: "forma_banks" }
  | { kind: "ndflka_banks" }
  | { kind: "smart_autopay" }
  | { kind: "stub" }
  | { kind: "error"; failure: LoadFailure }
  | {
      kind: "screen";
      theme: LoadedTenant["theme"];
      forcedState: ForcedState;
      showHandoff: boolean;
      initialStage: DemoStage | null;
      bankSelectFirst?: boolean;
    };

/** Нормализуем путь: убираем хвостовой слэш (кроме корня), нижний регистр. */
function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return (trimmed === "" ? "/" : trimmed).toLowerCase();
}

async function resolveRoute(pathname: string, search: string): Promise<Route> {
  const path = normalizePath(pathname);

  // Страница со списком демо — по служебному пути, и только по нему.
  if (path === LAUNCHER_PATH) {
    return { kind: "launcher" };
  }
  if (path === CJM_PATH) {
    return { kind: "cjm" };
  }
  if (path === FORMA_BANKS_PATH) {
    return { kind: "forma_banks" };
  }
  if (path === NDFLKA_BANKS_PATH) {
    return { kind: "ndflka_banks" };
  }
  if (path === SMART_AUTOPAY_PATH) {
    return { kind: "smart_autopay" };
  }

  // Прямая ссылка подрядчика: путь задаёт тему и архетип, query уточняет состояние.
  const pathRoute = PATH_ROUTES[path];
  if (pathRoute) {
    return resolveScreen(buildContentSearch(pathRoute, search));
  }

  // Корень сохраняет обратную совместимость с прямыми `?t=`/`?tenant=` ссылками
  // и приёмочным прогоном: интент в query открывает экран, пустой корень — заглушку.
  if (path === "/") {
    const params = new URLSearchParams(search);
    const hasTenantIntent =
      params.has("t") ||
      params.has("tenant") ||
      params.has("archetype") ||
      params.has("stage");
    if (hasTenantIntent) return resolveScreen(search);
  }

  // Ни известный путь, ни корень с интентом — нейтральная заглушка (в т.ч. любой
  // неизвестный путь: не белый экран и без намёка на другие демо).
  return { kind: "stub" };
}

/**
 * Собирает эффективный query для прямой ссылки: тема и архетип берутся из пути
 * и перекрывают query, `?t=` игнорируется (путь — единственный источник темы),
 * остальные уточнения состояния сохраняются.
 */
function buildContentSearch(
  route: { tenant: string; archetype: TenantConfig["archetype"] },
  search: string,
): string {
  const params = new URLSearchParams(search);
  params.set("tenant", route.tenant);
  params.set("archetype", route.archetype);
  params.delete("t");
  return `?${params.toString()}`;
}

async function resolveScreen(search: string): Promise<Route> {
  const params = new URLSearchParams(search);

  const stateParam = params.get("state");
  const showHandoff = stateParam === "handoff";
  const forcedState = (FORCED_STATES as readonly string[]).includes(stateParam ?? "")
    ? (stateParam as ForcedState)
    : null;
  const initialStage = parseStage(params.get("stage"));

  try {
    const loaded = await loadTenant(search, {
      archetype: parseArchetype(params.get("archetype")),
      a11yMode: parseA11yMode(params.get("a11y")),
    });
    return {
      kind: "screen",
      theme: loaded.theme,
      forcedState,
      showHandoff,
      initialStage,
    };
  } catch (error) {
    if (error instanceof TenantLoadError) {
      return { kind: "error", failure: error.failure };
    }
    throw error;
  }
}

/*
 * Список архетипов берётся ИЗ СХЕМЫ, а не переписывается здесь руками.
 *
 * Второй список расходился молча: `?archetype=` отбрасывал архетипы,
 * добавленные позже, и путь терял управление видом экрана — спасал только
 * совпадающий `archetype` внутри конфига темы. Производный список делает
 * расхождение невозможным, а не маловероятным.
 */
const ARCHETYPES: readonly TenantConfig["archetype"][] =
  tenantSchema.shape.archetype.options;

function parseArchetype(value: string | null): TenantConfig["archetype"] | null {
  // Перебор по списку, а не сравнение с двумя именами: прежняя запись молча
  // отбрасывала архетипы, добавленные позже, и путь терял управление видом
  // экрана — спасал только совпадающий archetype внутри конфига темы.
  return ARCHETYPES.includes(value as TenantConfig["archetype"])
    ? (value as TenantConfig["archetype"])
    : null;
}

function parseA11yMode(value: string | null): TenantConfig["a11y_mode"] | null {
  return value === "enforced" || value === "donor_faithful" ? value : null;
}

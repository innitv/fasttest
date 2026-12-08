import type { ReactNode } from "react";

import { CjmPhoneShell } from "./CjmPhoneShell";
import type { DemoStage } from "./demo-flow";

export interface CjmTabItem<T extends string | number> {
  id: T;
  label: string;
}

interface Props<T extends string | number> {
  badge: string;
  badgeClassName?: string;
  subtitle: string;
  tabs: readonly CjmTabItem<T>[];
  activeTabId: T;
  onSelectTab: (id: T) => void;
  activeTabClassName?: string;
  headerActions?: ReactNode;
  onReset: () => void;
  liveStage: DemoStage;
  phone: ReactNode;
  children: ReactNode;
}

/**
 * Общая веб-оболочка CJM-витрин (`/cjm`, `/forma-banks`, `/ndflka-banks`):
 * тёмная шапка с вкладками этапов/категорий, слева iPhone `390×844` в `CjmPhoneShell`,
 * справа панель вариантов и пресетов.
 */
export function CjmShowcaseLayout<T extends string | number>({
  badge,
  badgeClassName = "bg-white text-[#121212]",
  subtitle,
  tabs,
  activeTabId,
  onSelectTab,
  activeTabClassName = "bg-[#005BFF] text-white",
  headerActions,
  onReset,
  liveStage,
  phone,
  children,
}: Props<T>) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#EFEFF2",
        color: "#121212",
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
      className="flex flex-col"
    >
      <header className="w-full px-4 py-3 bg-[#15191E] text-white border-b border-white/10">
        <div className="max-w-[1160px] mx-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className={`text-[13px] font-bold tracking-tight px-2.5 py-0.5 rounded-[8px] ${badgeClassName}`}
              >
                {badge}
              </span>
              <span className="text-[13px] text-white/75">{subtitle}</span>
            </div>
            <div className="flex items-center gap-2">
              {headerActions}
              <button
                type="button"
                onClick={onReset}
                className="px-3 py-1.5 rounded-[10px] bg-white/10 hover:bg-white/20 text-[12px] font-medium text-white cursor-pointer"
              >
                Сбросить сценарий
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
              const active = tab.id === activeTabId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`px-4 py-2 rounded-[10px] text-[13px] font-semibold cursor-pointer ${
                    active
                      ? activeTabClassName
                      : "bg-white/10 text-white/85 hover:bg-white/15"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[410px_1fr] gap-8 items-start">
        <div className="flex justify-center">
          <CjmPhoneShell stage={liveStage}>{phone}</CjmPhoneShell>
        </div>
        <aside className="flex flex-col gap-5">{children}</aside>
      </main>
    </div>
  );
}

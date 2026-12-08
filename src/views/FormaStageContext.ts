import { createContext, useContext } from "react";
import type { FormaStageId } from "@demo/theme/forma-stages";

export interface FormaStageContextValue {
  stageId: FormaStageId;
  isRepeatVisit: boolean;
  onSelectStage: (id: FormaStageId) => void;
  onToggleRepeat: () => void;
  onReset: () => void;
  openPaymentSheetSignal?: number;
  showMobileMenu?: boolean;
}

export const FormaStageContext = createContext<FormaStageContextValue | null>(null);

export function useFormaStage() {
  return useContext(FormaStageContext);
}

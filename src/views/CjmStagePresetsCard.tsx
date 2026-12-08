interface PresetItem {
  label: string;
}

interface Props<T extends PresetItem> {
  presets: readonly T[];
  onSelect: (preset: T) => void;
}

/**
 * Карточка быстрого перехода по стадиям сценария для веб-витрин CJM.
 */
export function CjmStagePresetsCard<T extends PresetItem>({ presets, onSelect }: Props<T>) {
  return (
    <div className="p-6 rounded-[20px] bg-white border border-black/10 flex flex-col gap-3">
      <h2 className="text-[16px] font-bold text-[#121212] m-0">
        Быстрый переход по экранам сценария
      </h2>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onSelect(p)}
            className="px-3.5 py-2 rounded-[12px] bg-[#EFEFF2] hover:bg-[#E5E5EA] text-[13px] font-semibold text-[#121212] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

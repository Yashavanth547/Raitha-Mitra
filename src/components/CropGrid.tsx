import { Apple, Citrus, Leaf, Sprout, Trees, Wheat } from "lucide-react";
import { CROP_OPTIONS, UI_STRINGS } from "../i18n";
import type { CropId, Locale } from "../types";

interface CropGridProps {
  locale: Locale;
  selectedCrop: CropId;
  onSelectCrop: (crop: CropId) => void;
}

function CropIcon({ id, active }: { id: CropId; active: boolean }) {
  const cls = `h-4 w-4 shrink-0 ${active ? "text-[#a3e635]" : "text-[#98a99c]"}`;
  switch (id) {
    case "tomato":
      return <Citrus className={cls} aria-hidden="true" />;
    case "potato":
      return <Sprout className={cls} aria-hidden="true" />;
    case "pepper":
      return <Leaf className={cls} aria-hidden="true" />;
    case "corn":
      return <Wheat className={cls} aria-hidden="true" />;
    case "apple":
      return <Apple className={cls} aria-hidden="true" />;
    case "grape":
      return <Trees className={cls} aria-hidden="true" />;
    default:
      return <Leaf className={cls} aria-hidden="true" />;
  }
}

export function CropGrid({ locale, selectedCrop, onSelectCrop }: CropGridProps) {
  const t = UI_STRINGS[locale];

  return (
    <div>
      <div className="mb-3.5 flex items-baseline justify-between gap-4">
        <h2 className="text-base font-semibold text-[#eef4ef]">{t.step1Title}</h2>
        <span className="text-xs text-[#98a99c]">{t.step1Hint}</span>
      </div>

      <div
        role="radiogroup"
        aria-label={t.step1Title}
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4"
      >
        {CROP_OPTIONS.map((crop) => {
          const isSelected = selectedCrop === crop.id;
          return (
            <button
              key={crop.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectCrop(crop.id)}
              className={`flex min-h-[68px] flex-col justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635] ${
                isSelected
                  ? "border-[#a3e635] bg-[#a3e635]/10 text-[#eef4ef]"
                  : "border-white/10 bg-[#1e2a22] text-[#eef4ef] hover:border-[#a3e635]/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <CropIcon id={crop.id} active={isSelected} />
                <span className="font-mono text-[11px] text-[#98a99c] tabular-nums">
                  {crop.count}
                </span>
              </div>
              <span className="mt-2 truncate text-xs font-semibold">
                {locale === "kn" ? crop.kn : crop.en}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { CROP_OPTIONS, UI_STRINGS } from "../i18n";
import type { CropId, Locale, TreatmentEntry } from "../types";

interface OrganicGuideViewProps {
  locale: Locale;
  treatments: Record<string, TreatmentEntry>;
}

export function OrganicGuideView({ locale, treatments }: OrganicGuideViewProps) {
  const t = UI_STRINGS[locale];
  const isKn = locale === "kn";
  const [selectedCrop, setSelectedCrop] = useState<CropId>("all");

  const diseasedEntries = useMemo(() => {
    return Object.entries(treatments).filter(([, item]) => {
      if (item.is_healthy) return false;
      if (selectedCrop !== "all" && item.crop_id !== selectedCrop) return false;
      return true;
    });
  }, [treatments, selectedCrop]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#eef4ef] headline-balance">{t.organicTitle}</h1>
        <p className="mt-1 text-sm text-[#98a99c]">{t.organicSubtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#18221b] p-1 w-fit">
        {CROP_OPTIONS.map((crop) => {
          const active = selectedCrop === crop.id;
          return (
            <button
              key={crop.id}
              type="button"
              onClick={() => setSelectedCrop(crop.id)}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#a3e635] text-[#0d140f] font-semibold"
                  : "text-[#98a99c] hover:text-[#eef4ef]"
              }`}
            >
              {isKn ? crop.kn : crop.en}
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {diseasedEntries.map(([key, item]) => (
          <article
            key={key}
            className="rounded-xl border border-white/10 bg-[#18221b] p-5"
          >
            <div className="flex items-baseline justify-between gap-3">
              <div className="text-xs text-[#a3e635]">
                <span>{isKn ? item.crop_kn : item.crop_en}</span>
                <span aria-hidden="true" className="mx-1.5 text-[#98a99c]">
                  ·
                </span>
                <span className="text-[#98a99c]">{item.severity}</span>
              </div>
              <span className="font-mono text-[11px] text-[#98a99c]">{item.pathogen}</span>
            </div>

            <h2 className="mt-1.5 text-lg font-semibold text-[#eef4ef]">
              {isKn ? item.disease_kn : item.disease_en}
            </h2>

            <div className="my-4 h-px bg-white/10" />

            <h3 className="text-xs font-semibold text-[#a3e635]">{t.treatmentsHeading}</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#eef4ef]/90 marker:text-[#a3e635]">
              {(isKn ? item.organic_treatments_kn : item.organic_treatments_en).map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>

            <div className="my-4 h-px bg-white/10" />

            <h3 className="text-xs font-semibold text-[#eef4ef]">{t.preventionHeading}</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#98a99c]">
              {(isKn ? item.prevention_kn : item.prevention_en).map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

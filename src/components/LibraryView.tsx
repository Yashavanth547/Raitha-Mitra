import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { CROP_OPTIONS, UI_STRINGS } from "../i18n";
import type { CropId, Locale, TreatmentEntry } from "../types";

interface LibraryViewProps {
  locale: Locale;
  treatments: Record<string, TreatmentEntry>;
}

export function LibraryView({ locale, treatments }: LibraryViewProps) {
  const t = UI_STRINGS[locale];
  const isKn = locale === "kn";
  const [cropFilter, setCropFilter] = useState<CropId>("all");
  const [query, setQuery] = useState("");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.entries(treatments).filter(([key, item]) => {
      if (cropFilter !== "all" && item.crop_id !== cropFilter) return false;
      if (!q) return true;
      return (
        key.toLowerCase().includes(q) ||
        item.crop_en.toLowerCase().includes(q) ||
        item.crop_kn.toLowerCase().includes(q) ||
        item.disease_en.toLowerCase().includes(q) ||
        item.disease_kn.toLowerCase().includes(q) ||
        item.pathogen.toLowerCase().includes(q)
      );
    });
  }, [treatments, cropFilter, query]);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#eef4ef] headline-balance">{t.libraryTitle}</h1>
        <p className="mt-1 text-sm text-[#98a99c]">{t.librarySubtitle}</p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#18221b] p-1 border border-white/10">
          {CROP_OPTIONS.map((crop) => {
            const active = cropFilter === crop.id;
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => setCropFilter(crop.id)}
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

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98a99c]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-lg border border-white/10 bg-[#18221b] py-2 pl-9 pr-3 text-sm text-[#eef4ef] placeholder-[#98a99c] focus:border-[#a3e635] focus:outline-none"
          />
        </div>
      </div>

      {/* High-density table */}
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#18221b]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs text-[#98a99c]">
              <th className="px-4 py-3 font-medium">Class Key</th>
              <th className="px-4 py-3 font-medium">{isKn ? "ಬೆಳೆ" : "Crop"}</th>
              <th className="px-4 py-3 font-medium">{isKn ? "ರೋಗ / ಸ್ಥಿತಿ" : "Condition"}</th>
              <th className="px-4 py-3 font-medium">{isKn ? "ರೋಗಾಣು" : "Pathogen"}</th>
              <th className="px-4 py-3 font-medium text-right">{t.severityLabel}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {entries.map(([key, item]) => {
              const isExpanded = expandedKey === key;
              return (
                <tr
                  key={key}
                  onClick={() => setExpandedKey(isExpanded ? null : key)}
                  className="cursor-pointer transition-colors hover:bg-[#1e2a22]"
                >
                  <td className="px-4 py-3 font-mono text-xs text-[#98a99c]">{key}</td>
                  <td className="px-4 py-3 text-xs font-medium text-[#eef4ef]">
                    {isKn ? item.crop_kn : item.crop_en}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#eef4ef]">
                      {isKn ? item.disease_kn : item.disease_en}
                    </div>
                    {isExpanded && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#98a99c]">
                        {isKn ? item.summary_kn : item.summary_en}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#98a99c]">{item.pathogen}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                    <span
                      className={
                        item.is_healthy
                          ? "text-[#a3e635]"
                          : item.severity === "Critical"
                          ? "text-red-400"
                          : "text-amber-300"
                      }
                    >
                      {item.is_healthy ? t.healthyStatus : item.severity}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

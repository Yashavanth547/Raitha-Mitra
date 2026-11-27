import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { UI_STRINGS } from "../i18n";
import type { GatekeeperError, Locale, PredictionResult } from "../types";

interface DiagnosticPanelProps {
  locale: Locale;
  isLoading: boolean;
  error: GatekeeperError | null;
  result: PredictionResult | null;
}

export function DiagnosticPanel({ locale, isLoading, error, result }: DiagnosticPanelProps) {
  const t = UI_STRINGS[locale];
  const isKn = locale === "kn";

  if (isLoading) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#18221b] p-6">
        <h2 className="text-lg font-semibold text-[#eef4ef]">{t.loadingTitle}</h2>
        <p className="mt-1 text-sm text-[#98a99c]">{t.loadingDesc}</p>
        <div className="mt-6 space-y-3 animate-pulse">
          <div className="h-5 w-2/3 rounded bg-[#1e2a22]" />
          <div className="h-4 w-full rounded bg-[#1e2a22]" />
          <div className="h-4 w-5/6 rounded bg-[#1e2a22]" />
          <div className="my-5 h-px bg-white/10" />
          <div className="h-4 w-1/2 rounded bg-[#1e2a22]" />
          <div className="h-4 w-full rounded bg-[#1e2a22]" />
          <div className="h-4 w-4/5 rounded bg-[#1e2a22]" />
        </div>
      </div>
    );
  }

  if (error) {
    const scorePct =
      typeof error.gatekeeper_leaf_score === "number"
        ? `${(error.gatekeeper_leaf_score * 100).toFixed(1)}%`
        : null;

    return (
      <div
        role="alert"
        className="rounded-xl border border-red-400/35 bg-[#18221b] p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[#eef4ef]">{t.rejectedTitle}</h2>
          </div>
          <span className="font-mono text-xs font-semibold text-red-400 tabular-nums">
            HTTP {error.status}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#eef4ef]">
          {isKn ? error.error_kn : error.error_en}
        </p>

        {(scorePct || error.detected_category) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-4 text-xs text-[#98a99c]">
            {scorePct && (
              <span>
                {t.gatekeeperScore}:{" "}
                <strong className="font-mono text-[#eef4ef] tabular-nums">{scorePct}</strong>
              </span>
            )}
            {scorePct && error.detected_category && <span aria-hidden="true">·</span>}
            {error.detected_category && (
              <span>
                {t.detectedCategory}:{" "}
                <strong className="text-[#eef4ef]">{error.detected_category}</strong>
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  if (!result) {
    return (
      <div className="rounded-xl border border-white/10 bg-[#18221b] p-6">
        <h2 className="text-lg font-semibold text-[#eef4ef]">{t.reportTitle}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#98a99c]">{t.reportSubtitle}</p>

        <ol className="mt-6 space-y-4 border-t border-white/10 pt-5">
          <li>
            <p className="text-sm font-semibold text-[#eef4ef]">{t.stage1Title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#98a99c]">{t.stage1Desc}</p>
          </li>
          <li>
            <p className="text-sm font-semibold text-[#eef4ef]">{t.stage2Title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#98a99c]">{t.stage2Desc}</p>
          </li>
          <li>
            <p className="text-sm font-semibold text-[#eef4ef]">{t.stage3Title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#98a99c]">{t.stage3Desc}</p>
          </li>
        </ol>
      </div>
    );
  }

  const { advisory, confidence } = result.prediction;
  const cropName = isKn ? advisory.crop_kn : advisory.crop_en;
  const diseaseName = isKn ? advisory.disease_kn : advisory.disease_en;
  const summary = isKn ? advisory.summary_kn : advisory.summary_en;
  const visualNotes = isKn ? result.visual_notes_kn : result.visual_notes_en;
  const symptoms = isKn ? advisory.symptoms_kn : advisory.symptoms_en;
  const treatments = isKn ? advisory.organic_treatments_kn : advisory.organic_treatments_en;
  const prevention = isKn ? advisory.prevention_kn : advisory.prevention_en;

  const statusText = advisory.is_healthy
    ? t.healthyStatus
    : `${t.severityLabel}: ${advisory.severity}`;

  return (
    <div className="rounded-xl border border-white/10 bg-[#18221b] p-6">
      {/* Header Metadata & Confidence */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#98a99c]">
            <span className="font-medium text-[#a3e635]">{cropName}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#eef4ef]">
              {advisory.is_healthy ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#a3e635]" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              )}
              {statusText}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {t.gatekeeperScore} {(result.gatekeeper_leaf_score * 100).toFixed(0)}%
            </span>
          </div>

          <h2 className="mt-1.5 text-xl font-bold text-[#eef4ef] headline-balance">
            {diseaseName}
          </h2>
          <p className="mt-0.5 text-xs text-[#98a99c]">{advisory.pathogen}</p>
        </div>

        <div className="shrink-0 text-right">
          <span className="block text-[11px] text-[#98a99c]">{t.confidence}</span>
          <span className="font-mono text-2xl font-bold text-[#a3e635] tabular-nums">
            {(confidence * 100).toFixed(1)}%
          </span>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[#eef4ef]/90">{summary}</p>
      {visualNotes && (
        <p className="mt-2 text-xs leading-relaxed text-[#98a99c]">
          <strong className="font-medium text-[#eef4ef]">{t.visualObservation}:</strong>{" "}
          {visualNotes}
        </p>
      )}

      {/* Symptoms */}
      <div className="my-5 h-px bg-white/10" />
      <section>
        <h3 className="text-sm font-semibold text-[#eef4ef]">{t.symptomsHeading}</h3>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-[#eef4ef]/85">
          {symptoms.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Organic Treatments */}
      <div className="my-5 h-px bg-white/10" />
      <section>
        <h3 className="text-sm font-semibold text-[#a3e635]">{t.treatmentsHeading}</h3>
        <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm text-[#eef4ef] marker:text-[#a3e635]">
          {treatments.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Prevention */}
      <div className="my-5 h-px bg-white/10" />
      <section>
        <h3 className="text-sm font-semibold text-[#eef4ef]">{t.preventionHeading}</h3>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-[#eef4ef]/85">
          {prevention.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Top-3 Class Probabilities */}
      <div className="my-5 h-px bg-white/10" />
      <section>
        <h3 className="text-sm font-semibold text-[#eef4ef]">{t.top3Heading}</h3>
        <div className="mt-3 space-y-2.5">
          {result.alternatives.map((alt) => {
            const pct = (alt.confidence * 100).toFixed(1);
            const label = isKn ? alt.advisory.disease_kn : alt.advisory.disease_en;
            return (
              <div key={alt.class_key}>
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate text-[#eef4ef]/90">{label}</span>
                  <span className="font-mono text-[#98a99c] tabular-nums">{pct}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#121914]">
                  <div
                    className="h-full rounded-full bg-[#a3e635]"
                    style={{ width: `${Math.min(100, alt.confidence * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

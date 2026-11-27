import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { CropGrid } from "./components/CropGrid";
import { DeliverablesView } from "./components/DeliverablesView";
import { DiagnosticPanel } from "./components/DiagnosticPanel";
import { LibraryView } from "./components/LibraryView";
import { OrganicGuideView } from "./components/OrganicGuideView";
import { TopBar, type ActiveTab } from "./components/TopBar";
import { UploadZone, type SelectedImage } from "./components/UploadZone";
import { UI_STRINGS } from "./i18n";
import type {
  CropId,
  GatekeeperError,
  Locale,
  PredictionResult,
  ScanHistoryItem,
  TreatmentEntry,
} from "./types";

export default function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const [activeTab, setActiveTab] = useState<ActiveTab>("diagnose");
  const [selectedCrop, setSelectedCrop] = useState<CropId>("all");
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<GatekeeperError | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [treatments, setTreatments] = useState<Record<string, TreatmentEntry>>({});

  const t = UI_STRINGS[locale];
  const isKn = locale === "kn";

  useEffect(() => {
    fetch("/api/treatments")
      .then((res) => res.json())
      .then((data) => {
        if (data?.classes) setTreatments(data.classes);
      })
      .catch(() => {});
  }, []);

  const handleToggleLocale = () => {
    setLocale((prev) => (prev === "en" ? "kn" : "en"));
  };

  const handleImageSelect = (img: SelectedImage | null) => {
    setSelectedImage(img);
    setError(null);
    if (!img) {
      setResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: selectedImage.dataUrl,
          mimeType: selectedImage.mimeType,
          crop: selectedCrop,
          locale,
        }),
      });

      const payload = await response.json();
      const nowTime = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      if (!response.ok) {
        const errPayload: GatekeeperError = {
          status: response.status,
          error_code: payload.error_code,
          gatekeeper_leaf_score: payload.gatekeeper_leaf_score,
          detected_category: payload.detected_category,
          error_en: payload.error_en || "Image rejected during leaf validation.",
          error_kn: payload.error_kn || "ಎಲೆ ಪರಿಶೀಲನೆಯ ಸಮಯದಲ್ಲಿ ಚಿತ್ರವನ್ನು ತಿರಸ್ಕರಿಸಲಾಗಿದೆ.",
        };
        setError(errPayload);
        setHistory((prev) => [
          {
            id: `${Date.now()}`,
            timestamp: nowTime,
            fileName: selectedImage.name,
            cropFilter: selectedCrop,
            status: "rejected",
            gatekeeperScore: payload.gatekeeper_leaf_score,
          },
          ...prev.slice(0, 9),
        ]);
        return;
      }

      const predResult = payload as PredictionResult;
      setResult(predResult);
      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          timestamp: nowTime,
          fileName: selectedImage.name,
          cropFilter: selectedCrop,
          status: "diagnosed",
          diseaseEn: predResult.prediction.advisory.disease_en,
          diseaseKn: predResult.prediction.advisory.disease_kn,
          confidence: predResult.prediction.confidence,
          gatekeeperScore: predResult.gatekeeper_leaf_score,
          isHealthy: predResult.prediction.advisory.is_healthy,
          result: predResult,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (err) {
      setError({
        status: 500,
        error_en: err instanceof Error ? err.message : "Network error while analyzing image.",
        error_kn: "ಚಿತ್ರವನ್ನು ವಿಶ್ಲೇಷಿಸುವಾಗ ನೆಟ್‌ವರ್ಕ್ ದೋಷ ಉಂಟಾಗಿದೆ.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#121914] text-[#eef4ef]">
      <TopBar
        locale={locale}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onToggleLocale={handleToggleLocale}
      />

      <main className="mx-auto max-w-7xl px-6 py-8">
        {activeTab === "diagnose" && (
          <div className="space-y-8">
            <section>
              <h1 className="text-2xl font-bold tracking-tight text-[#eef4ef] sm:text-3xl headline-balance">
                {t.heroTitle}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#98a99c]">
                {t.heroSubtitle}
              </p>
            </section>

            <section className="grid items-start gap-6 lg:grid-cols-[1fr_1.15fr]">
              {/* Left Panel: Crop Grid + Drag-and-Drop Upload */}
              <div className="rounded-xl border border-white/10 bg-[#18221b] p-6">
                <CropGrid
                  locale={locale}
                  selectedCrop={selectedCrop}
                  onSelectCrop={setSelectedCrop}
                />
                <div className="my-6 h-px bg-white/10" />
                <UploadZone
                  locale={locale}
                  selectedImage={selectedImage}
                  isAnalyzing={isAnalyzing}
                  onImageSelect={handleImageSelect}
                  onSelectSuggestedCrop={setSelectedCrop}
                  onAnalyze={handleAnalyze}
                />
              </div>

              {/* Right Panel: Gatekeeper & Organic Advisory */}
              <DiagnosticPanel
                locale={locale}
                isLoading={isAnalyzing}
                error={error}
                result={result}
              />
            </section>

            {/* Session Inspection Log */}
            <section className="rounded-xl border border-white/10 bg-[#18221b] p-6">
              <h2 className="text-base font-semibold text-[#eef4ef]">{t.historyHeading}</h2>
              {history.length === 0 ? (
                <p className="mt-2 text-xs text-[#98a99c]">{t.historyEmpty}</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[#98a99c]">
                        <th className="py-2.5 pr-4 font-medium">{t.colTime}</th>
                        <th className="py-2.5 pr-4 font-medium">{t.colSpecimen}</th>
                        <th className="py-2.5 pr-4 font-medium">{t.colOutcome}</th>
                        <th className="py-2.5 text-right font-medium">{t.colConfidence}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {history.map((item) => (
                        <tr
                          key={item.id}
                          onClick={() => {
                            if (item.result) {
                              setError(null);
                              setResult(item.result);
                            }
                          }}
                          className={
                            item.result
                              ? "cursor-pointer transition-colors hover:bg-[#1e2a22]"
                              : ""
                          }
                        >
                          <td className="py-2.5 pr-4 font-mono text-[#98a99c] tabular-nums">
                            {item.timestamp}
                          </td>
                          <td className="py-2.5 pr-4 text-[#eef4ef]">{item.fileName}</td>
                          <td className="py-2.5 pr-4">
                            {item.status === "rejected" ? (
                              <span className="font-mono text-red-400">HTTP 422 · Rejected</span>
                            ) : (
                              <span className={item.isHealthy ? "text-[#a3e635]" : "text-[#eef4ef]"}>
                                {isKn ? item.diseaseKn : item.diseaseEn}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 text-right font-mono tabular-nums text-[#98a99c]">
                            {typeof item.confidence === "number"
                              ? `${(item.confidence * 100).toFixed(1)}%`
                              : typeof item.gatekeeperScore === "number"
                              ? `${(item.gatekeeperScore * 100).toFixed(0)}% leaf`
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === "library" && (
          <LibraryView locale={locale} treatments={treatments} />
        )}

        {activeTab === "organic" && (
          <OrganicGuideView locale={locale} treatments={treatments} />
        )}

        {activeTab === "source" && <DeliverablesView locale={locale} />}
      </main>

      <footer className="border-t border-white/10 bg-[#121914]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-5 text-xs text-[#98a99c] sm:flex-row sm:items-center sm:justify-between">
          <span>{t.brand}</span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/api/download-zip?scope=flask"
              download="raitha-mitra-flask.zip"
              className="inline-flex items-center gap-1.5 text-[#a3e635] hover:underline whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.downloadFlaskZip}</span>
            </a>
            <a
              href="/api/download-zip?scope=full"
              download="raitha-mitra-project.zip"
              className="inline-flex items-center gap-1.5 text-[#eef4ef] hover:text-[#a3e635] hover:underline whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.downloadFullZip}</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

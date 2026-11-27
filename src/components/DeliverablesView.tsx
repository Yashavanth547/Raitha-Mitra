import { Check, Copy, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { UI_STRINGS } from "../i18n";
import type { DeliverableFile, Locale } from "../types";

interface DeliverablesViewProps {
  locale: Locale;
}

export function DeliverablesView({ locale }: DeliverablesViewProps) {
  const t = UI_STRINGS[locale];
  const [files, setFiles] = useState<DeliverableFile[]>([]);
  const [activeId, setActiveId] = useState<string>("app.py");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/deliverables")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.files) && data.files.length > 0) {
          setFiles(data.files);
          setActiveId(data.files[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const activeFile = files.find((f) => f.id === activeId) || files[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopiedId(activeFile.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDownload = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFile.relPath.split("/").pop() || "file.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#eef4ef] headline-balance">{t.sourceTitle}</h1>
          <p className="mt-1 text-sm text-[#98a99c]">{t.sourceSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="/api/download-zip?scope=flask"
            download="raitha-mitra-flask.zip"
            className="inline-flex items-center gap-2 rounded-lg border border-[#a3e635]/40 bg-[#1e2a22] px-4 py-2 text-xs font-semibold text-[#a3e635] transition-colors hover:border-[#a3e635] hover:bg-[#25352b] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.downloadFlaskZip}</span>
          </a>
          <a
            href="/api/download-zip?scope=full"
            download="raitha-mitra-project.zip"
            className="inline-flex items-center gap-2 rounded-lg bg-[#a3e635] px-4 py-2 text-xs font-bold text-[#0d140f] transition-colors hover:bg-[#bef264] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.downloadFullZip}</span>
          </a>
        </div>
      </div>

      {/* PyBabel & Flask Run Instructions */}
      <div className="rounded-xl border border-white/10 bg-[#18221b] p-5">
        <h2 className="text-sm font-semibold text-[#a3e635]">{t.babelCommandsTitle}</h2>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-[#121914] p-4 font-mono text-xs leading-relaxed text-[#eef4ef]">
{`# 1. Install Python dependencies
pip install -r requirements.txt

# 2. Extract & compile Flask-Babel Kannada (.po -> .mo) translations
pybabel extract -F babel.cfg -o messages.pot .
pybabel update -i messages.pot -d translations
pybabel compile -d translations

# 3. Train MobileNetV2 (16 PlantVillage classes) & run Flask server
python train.py --dataset dataset --output models
flask --app app.py run --host 0.0.0.0 --port 5000`}
        </pre>
      </div>

      {/* File Explorer + Code Viewer */}
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="rounded-xl border border-white/10 bg-[#18221b] p-3">
          <div className="space-y-1">
            {files.map((file) => {
              const active = file.id === activeId;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setActiveId(file.id)}
                  className={`w-full truncate rounded-lg px-3 py-2 text-left font-mono text-xs transition-colors ${
                    active
                      ? "bg-[#a3e635]/15 text-[#a3e635] font-semibold"
                      : "text-[#98a99c] hover:bg-[#1e2a22] hover:text-[#eef4ef]"
                  }`}
                >
                  {file.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-white/10 bg-[#18221b]">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3">
            <span className="truncate font-mono text-xs font-medium text-[#eef4ef]">
              flask_app/{activeFile?.relPath}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#1e2a22] px-3 py-1.5 text-xs font-medium text-[#eef4ef] hover:border-[#a3e635]/50"
              >
                {copiedId === activeFile?.id ? (
                  <Check className="h-3.5 w-3.5 text-[#a3e635]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedId === activeFile?.id ? t.copied : t.copyCode}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#a3e635] px-3 py-1.5 text-xs font-semibold text-[#0d140f] hover:bg-[#bef264]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.downloadFile}</span>
              </button>
            </div>
          </div>

          <pre className="max-h-[560px] overflow-auto p-4 font-mono text-xs leading-relaxed text-[#eef4ef]/90">
            <code>{activeFile?.content || ""}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}

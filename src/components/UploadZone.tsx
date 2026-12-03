import { Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { UI_STRINGS } from "../i18n";
import type { CropId, Locale } from "../types";

export interface SelectedImage {
  dataUrl: string;
  mimeType: string;
  name: string;
  sizeLabel: string;
}

interface UploadZoneProps {
  locale: Locale;
  selectedImage: SelectedImage | null;
  isAnalyzing: boolean;
  onImageSelect: (img: SelectedImage | null) => void;
  onSelectSuggestedCrop: (crop: CropId) => void;
  onAnalyze: () => void;
}

const SAMPLE_SPECIMENS: Array<{
  id: string;
  crop: CropId;
  labelEn: string;
  labelKn: string;
  src: string;
  fileName: string;
}> = [
  {
    id: "tomato-blight",
    crop: "tomato",
    labelEn: "Tomato Leaf",
    labelKn: "ಟೊಮ್ಯಾಟೊ ಎಲೆ",
    src: "/src/assets/images/sample_tomato_blight_1795700058166.jpg",
    fileName: "tomato_early_blight_sample.jpg",
  },
  {
    id: "potato-blight",
    crop: "potato",
    labelEn: "Potato Leaf",
    labelKn: "ಆಲೂಗಡ್ಡೆ ಎಲೆ",
    src: "/src/assets/images/sample_potato_blight_1795700056134.jpg",
    fileName: "potato_late_blight_sample.jpg",
  },
  {
    id: "pepper-healthy",
    crop: "pepper",
    labelEn: "Bell Pepper Leaf",
    labelKn: "ಮೆಣಸಿನಕಾಯಿ ಎಲೆ",
    src: "/src/assets/images/sample_healthy_pepper_1795700058738.jpg",
    fileName: "pepper_healthy_sample.jpg",
  },
];

export function UploadZone({
  locale,
  selectedImage,
  isAnalyzing,
  onImageSelect,
  onSelectSuggestedCrop,
  onAnalyze,
}: UploadZoneProps) {
  const t = UI_STRINGS[locale];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const readFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = typeof ev.target?.result === "string" ? ev.target.result : "";
      if (!dataUrl) return;
      onImageSelect({
        dataUrl,
        mimeType: file.type || "image/jpeg",
        name: file.name,
        sizeLabel: `${(file.size / 1024).toFixed(1)} KB`,
      });
    };
    reader.readAsDataURL(file);
  };

  const loadSample = async (sample: (typeof SAMPLE_SPECIMENS)[number]) => {
    try {
      const res = await fetch(sample.src);
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = typeof ev.target?.result === "string" ? ev.target.result : "";
        if (!dataUrl) return;
        onSelectSuggestedCrop(sample.crop);
        onImageSelect({
          dataUrl,
          mimeType: blob.type || "image/jpeg",
          name: sample.fileName,
          sizeLabel: `${(blob.size / 1024).toFixed(1)} KB`,
        });
      };
      reader.readAsDataURL(blob);
    } catch {
      // Fallback: keep current state if fetch fails
    }
  };

  return (
    <div>
      <div className="mb-3.5 flex items-baseline justify-between gap-4">
        <h2 className="text-base font-semibold text-[#eef4ef]">{t.step2Title}</h2>
        <span className="text-xs text-[#98a99c]">{t.step2Hint}</span>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label={t.dropTitle}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) readFile(dropped);
        }}
        className={`cursor-pointer rounded-xl border border-dashed p-5 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635] ${
          isDragging
            ? "border-[#a3e635] bg-[#a3e635]/10"
            : "border-[#a3e635]/35 bg-[#121914]/70 hover:border-[#a3e635]/65"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) readFile(file);
            e.target.value = "";
          }}
        />

        {!selectedImage ? (
          <div className="flex flex-col items-center justify-center py-6">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-[#1e2a22] text-[#a3e635]">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-[#eef4ef]">{t.dropTitle}</p>
            <p className="mt-1 text-xs text-[#98a99c]">{t.dropSub}</p>
          </div>
        ) : (
          <div className="text-left" onClick={(e) => e.stopPropagation()}>
            <div className="relative overflow-hidden rounded-lg bg-[#1e2a22]">
              <img
                src={selectedImage.dataUrl}
                alt={selectedImage.name}
                referrerPolicy="no-referrer"
                className="h-56 w-full object-cover"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-[#eef4ef]">{selectedImage.name}</p>
                <p className="font-mono text-[11px] text-[#98a99c] tabular-nums">
                  {selectedImage.sizeLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onImageSelect(null)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-white/10 bg-[#1e2a22] px-3 py-1.5 text-xs font-medium text-[#eef4ef] transition-colors hover:border-white/25"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.removeBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sample Leaf Quick-Load Strip */}
      <div className="mt-4">
        <p className="mb-2 text-xs text-[#98a99c]">{t.samplesLabel}</p>
        <div className="grid grid-cols-3 gap-2.5">
          {SAMPLE_SPECIMENS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => loadSample(sample)}
              className="group overflow-hidden rounded-lg border border-white/10 bg-[#1e2a22] text-left transition-colors hover:border-[#a3e635]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
            >
              <div className="h-14 w-full overflow-hidden bg-[#121914]">
                <img
                  src={sample.src}
                  alt={locale === "kn" ? sample.labelKn : sample.labelEn}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-105"
                />
              </div>
              <span className="block truncate px-2.5 py-1.5 text-[11px] font-medium text-[#eef4ef]">
                {locale === "kn" ? sample.labelKn : sample.labelEn}
              </span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!selectedImage || isAnalyzing}
        onClick={onAnalyze}
        className="mt-5 w-full rounded-lg bg-[#a3e635] px-5 py-3 text-sm font-bold text-[#0d140f] transition-colors duration-150 hover:bg-[#bef264] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
      >
        {isAnalyzing ? t.analyzingBtn : t.analyzeBtn}
      </button>
    </div>
  );
}

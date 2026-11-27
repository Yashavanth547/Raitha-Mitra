import type { CropId, Locale } from "./types";

export const UI_STRINGS: Record<
  Locale,
  {
    brand: string;
    navDiagnose: string;
    navLibrary: string;
    navOrganic: string;
    navSource: string;
    switchLang: string;
    heroTitle: string;
    heroSubtitle: string;
    step1Title: string;
    step1Hint: string;
    step2Title: string;
    step2Hint: string;
    dropTitle: string;
    dropSub: string;
    samplesLabel: string;
    removeBtn: string;
    analyzeBtn: string;
    analyzingBtn: string;
    reportTitle: string;
    reportSubtitle: string;
    stage1Title: string;
    stage1Desc: string;
    stage2Title: string;
    stage2Desc: string;
    stage3Title: string;
    stage3Desc: string;
    loadingTitle: string;
    loadingDesc: string;
    rejectedTitle: string;
    gatekeeperScore: string;
    detectedCategory: string;
    confidence: string;
    healthyStatus: string;
    severityLabel: string;
    visualObservation: string;
    symptomsHeading: string;
    treatmentsHeading: string;
    preventionHeading: string;
    top3Heading: string;
    historyHeading: string;
    historyEmpty: string;
    colTime: string;
    colSpecimen: string;
    colOutcome: string;
    colConfidence: string;
    libraryTitle: string;
    librarySubtitle: string;
    searchPlaceholder: string;
    organicTitle: string;
    organicSubtitle: string;
    sourceTitle: string;
    sourceSubtitle: string;
    copyCode: string;
    copied: string;
    downloadFile: string;
    downloadFlaskZip: string;
    downloadFullZip: string;
    babelCommandsTitle: string;
    classesUnit: string;
  }
> = {
  en: {
    brand: "Raitha Mitra",
    navDiagnose: "Diagnose",
    navLibrary: "Crop Library",
    navOrganic: "Organic Guide",
    navSource: "Python Source",
    switchLang: "ಕನ್ನಡ",
    heroTitle: "AI Leaf Disease Diagnostics & Organic Field Advisory",
    heroSubtitle:
      "Select a crop context and upload a close-up leaf specimen. An out-of-distribution gatekeeper rejects non-crop images (HTTP 422) before predicting across 16 PlantVillage classes.",
    step1Title: "1. Select Crop Type",
    step1Hint: "Optional context filter",
    step2Title: "2. Upload Leaf Specimen",
    step2Hint: "JPG, PNG, or WEBP · Drag & drop",
    dropTitle: "Drag and drop a leaf photo here",
    dropSub: "or click to browse from your device",
    samplesLabel: "Quick test specimens",
    removeBtn: "Clear",
    analyzeBtn: "Analyze Leaf",
    analyzingBtn: "Analyzing...",
    reportTitle: "Diagnostic & Organic Advisory Report",
    reportSubtitle:
      "Upload a leaf photo or load a test specimen on the left to start the two-stage inspection pipeline.",
    stage1Title: "Stage 1 · CLIP ViT-B/32 Gatekeeper",
    stage1Desc: "Rejects human faces, vehicles, buildings, or non-leaf photos with HTTP 422.",
    stage2Title: "Stage 2 · MobileNetV2 16-Class Classifier",
    stage2Desc: "Identifies crop health or disease across Tomato, Potato, Pepper, Corn, Apple, and Grape.",
    stage3Title: "Stage 3 · Organic Treatment Mapping",
    stage3Desc: "Returns dosage-level organic sprays and field prevention methods in English & Kannada.",
    loadingTitle: "Inspecting leaf specimen...",
    loadingDesc: "Running foliage gatekeeper validation and 16-class disease inference.",
    rejectedTitle: "Image Rejected by Gatekeeper",
    gatekeeperScore: "Leaf Gatekeeper Score",
    detectedCategory: "Detected Subject",
    confidence: "Confidence",
    healthyStatus: "Healthy",
    severityLabel: "Severity",
    visualObservation: "Specimen Visual Observation",
    symptomsHeading: "Observed Symptoms",
    treatmentsHeading: "Organic Treatments & Dosage",
    preventionHeading: "Prevention Methods",
    top3Heading: "Top-3 Class Probabilities",
    historyHeading: "Session Inspection Log",
    historyEmpty: "No leaf specimens analyzed yet in this session.",
    colTime: "Time",
    colSpecimen: "Specimen",
    colOutcome: "Result",
    colConfidence: "Confidence",
    libraryTitle: "PlantVillage 16-Class Reference",
    librarySubtitle: "Browse all supported crop disease classes, causal pathogens, and severity ratings.",
    searchPlaceholder: "Search crop, disease, or pathogen...",
    organicTitle: "Organic Formulation & Dosage Handbook",
    organicSubtitle: "Field-ready organic sprays and biological controls mapped directly from the advisory JSON.",
    sourceTitle: "Flask + PyTorch CLIP + MobileNetV2 Deliverables",
    sourceSubtitle: "Inspect, copy, or download the complete Python production files and Flask-Babel Kannada translations.",
    copyCode: "Copy",
    copied: "Copied",
    downloadFile: "Download",
    downloadFlaskZip: "Download Flask App (.zip)",
    downloadFullZip: "Download Full Project (.zip)",
    babelCommandsTitle: "Compile .po Translations & Launch Flask Server",
    classesUnit: "classes",
  },
  kn: {
    brand: "ರೈತ ಮಿತ್ರ",
    navDiagnose: "ರೋಗ ಪತ್ತೆ",
    navLibrary: "ಬೆಳೆ ಪಟ್ಟಿ",
    navOrganic: "ಸಾವಯವ ಮಾರ್ಗದರ್ಶಿ",
    navSource: "Python ಕೋಡ್",
    switchLang: "English",
    heroTitle: "ಎಐ ಎಲೆ ರೋಗ ಪತ್ತೆ ಮತ್ತು ಸಾವಯವ ಕೃಷಿ ಸಲಹೆ",
    heroSubtitle:
      "ಬೆಳೆಯ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಎಲೆಯ ಹತ್ತಿರದ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಗೇಟ್‌ಕೀಪರ್ ಬೆಳೆಯಲ್ಲದ ಚಿತ್ರಗಳನ್ನು (HTTP 422) ತಿರಸ್ಕರಿಸಿದ ನಂತರ 16 PlantVillage ವರ್ಗಗಳಲ್ಲಿ ರೋಗವನ್ನು ಪತ್ತೆಹಚ್ಚುತ್ತದೆ.",
    step1Title: "1. ಬೆಳೆಯ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    step1Hint: "ಐಚ್ಛಿಕ ಬೆಳೆ ಫಿಲ್ಟರ್",
    step2Title: "2. ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    step2Hint: "JPG, PNG, ಅಥವಾ WEBP · ಡ್ರ್ಯಾಗ್ ಮತ್ತು ಡ್ರಾಪ್",
    dropTitle: "ಎಲೆಯ ಫೋಟೋವನ್ನು ಇಲ್ಲಿಗೆ ಎಳೆದು ಬಿಡಿ",
    dropSub: "ಅಥವಾ ನಿಮ್ಮ ಸಾಧನದಿಂದ ಆಯ್ಕೆ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ",
    samplesLabel: "ತ್ವರಿತ ಪರೀಕ್ಷಾ ಮಾದರಿಗಳು",
    removeBtn: "ತೆಗೆದುಹಾಕಿ",
    analyzeBtn: "ಎಲೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಿ",
    analyzingBtn: "ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    reportTitle: "ರೋಗ ಪತ್ತೆ ಮತ್ತು ಸಾವಯವ ಚಿಕಿತ್ಸಾ ವರದಿ",
    reportSubtitle:
      "ಎರಡು-ಹಂತದ ತಪಾಸಣೆ ನಡೆಸಲು ಎಡಭಾಗದಲ್ಲಿ ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಪರೀಕ್ಷಾ ಮಾದರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    stage1Title: "ಹಂತ 1 · CLIP ViT-B/32 ಗೇಟ್‌ಕೀಪರ್",
    stage1Desc: "ಮನುಷ್ಯರ ಮುಖ, ವಾಹನಗಳು ಅಥವಾ ಬೆಳೆಯಲ್ಲದ ಚಿತ್ರಗಳನ್ನು HTTP 422 ದೋಷದೊಂದಿಗೆ ತಿರಸ್ಕರಿಸುತ್ತದೆ.",
    stage2Title: "ಹಂತ 2 · MobileNetV2 16-ವರ್ಗಗಳ ವರ್ಗೀಕರಣ",
    stage2Desc: "ಟೊಮ್ಯಾಟೊ, ಆಲೂಗಡ್ಡೆ, ಮೆಣಸಿನಕಾಯಿ, ಮೆಕ್ಕೆಜೋಳ, ಸೇಬು ಮತ್ತು ದ್ರಾಕ್ಷಿ ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚುತ್ತದೆ.",
    stage3Title: "ಹಂತ 3 · ಸಾವಯವ ಚಿಕಿತ್ಸಾ ಮಾರ್ಗದರ್ಶಿ",
    stage3Desc: "ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ಪ್ರಮಾಣಬದ್ಧ ಸಾವಯವ ಸಿಂಪಡಣೆ ಮತ್ತು ತಡೆಗಟ್ಟುವ ಕ್ರಮಗಳನ್ನು ನೀಡುತ್ತದೆ.",
    loadingTitle: "ಎಲೆಯ ಮಾದರಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    loadingDesc: "ಗೇಟ್‌ಕೀಪರ್ ಪರಿಶೀಲನೆ ಮತ್ತು 16-ವರ್ಗಗಳ ರೋಗ ಪತ್ತೆ ನಡೆಯುತ್ತಿದೆ.",
    rejectedTitle: "ಗೇಟ್‌ಕೀಪರ್‌ನಿಂದ ಚಿತ್ರ ತಿರಸ್ಕರಿಸಲ್ಪಟ್ಟಿದೆ",
    gatekeeperScore: "ಎಲೆ ಗೇಟ್‌ಕೀಪರ್ ಅಂಕ",
    detectedCategory: "ಪತ್ತೆಯಾದ ವಿಷಯ",
    confidence: "ನಿಖರತೆ",
    healthyStatus: "ಆರೋಗ್ಯಕರ",
    severityLabel: "ತೀವ್ರತೆ",
    visualObservation: "ಚಿತ್ರದ ದೃಶ್ಯ ಅವಲೋಕನ",
    symptomsHeading: "ಕಂಡುಬಂದ ರೋಗ ಲಕ್ಷಣಗಳು",
    treatmentsHeading: "ಸಾವಯವ ಚಿಕಿತ್ಸೆ ಮತ್ತು ಪ್ರಮಾಣ",
    preventionHeading: "ತಡೆಗಟ್ಟುವ ವಿಧಾನಗಳು",
    top3Heading: "ಅಗ್ರ-3 ರೋಗ ಸಾಧ್ಯತೆಗಳು",
    historyHeading: "ಈ ಅವಧಿಯ ತಪಾಸಣೆ ದಾಖಲೆ",
    historyEmpty: "ಈ ಅವಧಿಯಲ್ಲಿ ಇನ್ನೂ ಯಾವುದೇ ಎಲೆಯನ್ನು ವಿಶ್ಲೇಷಿಸಿಲ್ಲ.",
    colTime: "ಸಮಯ",
    colSpecimen: "ಮಾದರಿ",
    colOutcome: "ಫಲಿತಾಂಶ",
    colConfidence: "ನಿಖರತೆ",
    libraryTitle: "PlantVillage 16-ವರ್ಗಗಳ ಪಟ್ಟಿ",
    librarySubtitle: "ಬೆಂಬಲಿತ ಎಲ್ಲಾ ಬೆಳೆ ರೋಗಗಳು, ರೋಗಾಣುಗಳು ಮತ್ತು ತೀವ್ರತೆಯ ಮಟ್ಟವನ್ನು ನೋಡಿ.",
    searchPlaceholder: "ಬೆಳೆ, ರೋಗ ಅಥವಾ ರೋಗಾಣು ಹುಡುಕಿ...",
    organicTitle: "ಸಾವಯವ ದ್ರಾವಣ ಮತ್ತು ಪ್ರಮಾಣ ಕೈಪಿಡಿ",
    organicSubtitle: "ಸಲಹಾ JSON ನಿಂದ ನೇರವಾಗಿ ಪಡೆದ ಸಾವಯವ ಸಿಂಪಡಣೆ ಮತ್ತು ಜೈವಿಕ ನಿಯಂತ್ರಣ ವಿಧಾನಗಳು.",
    sourceTitle: "Flask + PyTorch CLIP + MobileNetV2 ಕೋಡ್ ಫೈಲ್‌ಗಳು",
    sourceSubtitle: "ಸಂಪೂರ್ಣ Python ಪ್ರೊಡಕ್ಷನ್ ಫೈಲ್‌ಗಳು ಮತ್ತು Flask-Babel ಕನ್ನಡ ಅನುವಾದಗಳನ್ನು ನೋಡಿ, ನಕಲಿಸಿ ಅಥವಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.",
    copyCode: "ನಕಲಿಸಿ",
    copied: "ನಕಲಿಸಲಾಗಿದೆ",
    downloadFile: "ಡೌನ್‌ಲೋಡ್",
    downloadFlaskZip: "Flask ಕೋಡ್ ಡೌನ್‌ಲೋಡ್ (.zip)",
    downloadFullZip: "ಸಂಪೂರ್ಣ ಪ್ರಾಜೆಕ್ಟ್ ಡೌನ್‌ಲೋಡ್ (.zip)",
    babelCommandsTitle: ".po ಅನುವಾದಗಳನ್ನು ಕಂಪೈಲ್ ಮಾಡಿ ಮತ್ತು Flask ಸರ್ವರ್ ಚಾಲನೆ ಮಾಡಿ",
    classesUnit: "ವರ್ಗಗಳು",
  },
};

export const CROP_OPTIONS: Array<{
  id: CropId;
  en: string;
  kn: string;
  count: number;
}> = [
  { id: "all", en: "All Crops", kn: "ಎಲ್ಲಾ ಬೆಳೆಗಳು", count: 16 },
  { id: "tomato", en: "Tomato", kn: "ಟೊಮ್ಯಾಟೊ", count: 3 },
  { id: "potato", en: "Potato", kn: "ಆಲೂಗಡ್ಡೆ", count: 3 },
  { id: "pepper", en: "Bell Pepper", kn: "ದೊಣ್ಣೆ ಮೆಣಸಿನಕಾಯಿ", count: 2 },
  { id: "corn", en: "Corn (Maize)", kn: "ಮೆಕ್ಕೆಜೋಳ", count: 3 },
  { id: "apple", en: "Apple", kn: "ಸೇಬು", count: 3 },
  { id: "grape", en: "Grape", kn: "ದ್ರಾಕ್ಷಿ", count: 2 },
];

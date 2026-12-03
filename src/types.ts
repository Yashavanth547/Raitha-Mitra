export type Locale = "en" | "kn";

export type CropId = "all" | "tomato" | "potato" | "pepper" | "corn" | "apple" | "grape";

export interface TreatmentEntry {
  crop_id: Exclude<CropId, "all">;
  crop_en: string;
  crop_kn: string;
  disease_en: string;
  disease_kn: string;
  pathogen: string;
  severity: "None" | "Moderate" | "High" | "Critical";
  is_healthy: boolean;
  summary_en: string;
  summary_kn: string;
  symptoms_en: string[];
  symptoms_kn: string[];
  organic_treatments_en: string[];
  organic_treatments_kn: string[];
  prevention_en: string[];
  prevention_kn: string[];
}

export interface PredictionResult {
  locale: Locale;
  gatekeeper_leaf_score: number;
  detected_subject: string;
  visual_notes_en: string;
  visual_notes_kn: string;
  prediction: {
    class_key: string;
    confidence: number;
    advisory: TreatmentEntry;
  };
  alternatives: Array<{
    class_key: string;
    confidence: number;
    advisory: TreatmentEntry;
  }>;
}

export interface GatekeeperError {
  status: number;
  error_code?: string;
  gatekeeper_leaf_score?: number;
  detected_category?: string;
  error_en: string;
  error_kn: string;
}

export interface DeliverableFile {
  id: string;
  label: string;
  relPath: string;
  language: string;
  content: string;
}

export interface ScanHistoryItem {
  id: string;
  timestamp: string;
  fileName: string;
  cropFilter: CropId;
  status: "diagnosed" | "rejected";
  diseaseEn?: string;
  diseaseKn?: string;
  confidence?: number;
  gatekeeperScore?: number;
  isHealthy?: boolean;
  result?: PredictionResult;
}

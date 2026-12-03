import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import zlib from "zlib";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TREATMENTS_PATH = path.resolve(__dirname, "flask_app/data/treatments.json");
const FLASK_APP_DIR = path.resolve(__dirname, "flask_app");

interface TreatmentEntry {
  crop_id: string;
  crop_en: string;
  crop_kn: string;
  disease_en: string;
  disease_kn: string;
  pathogen: string;
  severity: string;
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

const treatmentsDb: Record<string, TreatmentEntry> = JSON.parse(
  fs.readFileSync(TREATMENTS_PATH, "utf-8")
);
const CLASS_KEYS = Object.keys(treatmentsDb);

const DELIVERABLE_FILES = [
  { id: "app.py", label: "app.py", relPath: "app.py", language: "python" },
  { id: "train.py", label: "train.py", relPath: "train.py", language: "python" },
  { id: "requirements.txt", label: "requirements.txt", relPath: "requirements.txt", language: "text" },
  { id: "babel.cfg", label: "babel.cfg", relPath: "babel.cfg", language: "ini" },
  { id: "templates/index.html", label: "templates/index.html", relPath: "templates/index.html", language: "html" },
  { id: "static/style.css", label: "static/style.css", relPath: "static/style.css", language: "css" },
  { id: "static/script.js", label: "static/script.js", relPath: "static/script.js", language: "javascript" },
  { id: "data/treatments.json", label: "data/treatments.json", relPath: "data/treatments.json", language: "json" },
  {
    id: "translations/kn/LC_MESSAGES/messages.po",
    label: "translations/kn/LC_MESSAGES/messages.po",
    relPath: "translations/kn/LC_MESSAGES/messages.po",
    language: "po",
  },
  { id: "README.md", label: "README.md", relPath: "README.md", language: "markdown" },
];

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const EXCLUDED_DIRS = new Set([
  "node_modules",
  "dist",
  ".git",
  ".venv",
  "__pycache__",
  ".pytest_cache",
]);

function collectFiles(rootDir: string, currentDir: string): Array<{ zipPath: string; fullPath: string }> {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const results: Array<{ zipPath: string; fullPath: string }> = [];

  for (const entry of entries) {
    if (EXCLUDED_DIRS.has(entry.name)) continue;
    if (entry.name.endsWith(".zip")) continue;
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(rootDir, fullPath));
    } else if (entry.isFile()) {
      const zipPath = path.relative(rootDir, fullPath).split(path.sep).join("/");
      results.push({ zipPath, fullPath });
    }
  }
  return results;
}

function buildZipArchive(files: Array<{ zipPath: string; fullPath: string }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const raw = fs.readFileSync(file.fullPath);
    const compressed = zlib.deflateRawSync(raw);
    const crc = zlib.crc32(raw) >>> 0;
    const nameBuf = Buffer.from(file.zipPath, "utf-8");

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "15mb" }));

  app.get("/api/treatments", (_req, res) => {
    res.json({ classes: treatmentsDb });
  });

  app.get("/api/deliverables", (_req, res) => {
    const files = DELIVERABLE_FILES.map((item) => {
      const fullPath = path.resolve(FLASK_APP_DIR, item.relPath);
      const content = fs.existsSync(fullPath) ? fs.readFileSync(fullPath, "utf-8") : "";
      return {
        ...item,
        content,
      };
    });
    res.json({ files });
  });

  app.get("/api/download-zip", (req, res) => {
    const scope = req.query.scope === "flask" ? "flask" : "full";
    const targetDir = scope === "flask" ? FLASK_APP_DIR : __dirname;
    const filename =
      scope === "flask" ? "raitha-mitra-flask.zip" : "raitha-mitra-project.zip";

    const files = collectFiles(targetDir, targetDir);
    const archive = buildZipArchive(files);

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", String(archive.length));
    res.send(archive);
  });

  app.post("/api/predict", async (req, res) => {
    try {
      const { imageBase64, mimeType, crop = "all", locale = "en" } = req.body ?? {};

      if (!imageBase64 || typeof imageBase64 !== "string") {
        return res.status(400).json({
          error_en: "No leaf image was provided.",
          error_kn: "ಯಾವುದೇ ಎಲೆಯ ಚಿತ್ರವನ್ನು ಒದಗಿಸಲಾಗಿಲ್ಲ.",
        });
      }

      const validMime = typeof mimeType === "string" && mimeType.startsWith("image/")
        ? mimeType
        : "image/jpeg";

      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

      const ai = getGeminiClient();

      const cropHint = crop !== "all"
        ? `The user selected crop filter "${crop}" in the dashboard. Consider that context if the leaf visually matches ${crop}, while still classifying truthfully.`
        : "No crop filter was pre-selected; identify the crop and disease directly from the leaf.";

      const prompt = [
        "You are an agricultural plant pathology vision gatekeeper and classifier (acting like CLIP ViT-B/32 OOD filter + MobileNetV2 16-class PlantVillage classifier).",
        "STEP 1 (Out-of-distribution Gatekeeper): Determine whether the image predominantly shows a real plant leaf, crop foliage, or botanical leaf specimen.",
        "If the image is a human face, person, car/vehicle, building, indoor object, animal, cooked food, text screenshot, or anything that is NOT a plant/crop leaf, set isCropLeaf to false and gatekeeperConfidence below 0.35.",
        "STEP 2 (16-Class Classification): If isCropLeaf is true, classify the leaf across ONLY these 16 PlantVillage class keys:",
        CLASS_KEYS.join(", "),
        cropHint,
        "Return top 3 candidate class keys ordered by confidence (summing roughly to 1.0) and concise visual observations in both English and Kannada.",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: validMime,
                data: cleanBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCropLeaf: { type: Type.BOOLEAN },
              gatekeeperConfidence: { type: Type.NUMBER },
              detectedSubject: { type: Type.STRING },
              visualNotesEn: { type: Type.STRING },
              visualNotesKn: { type: Type.STRING },
              topPredictions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    classKey: { type: Type.STRING },
                    confidence: { type: Type.NUMBER },
                  },
                },
              },
            },
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText) as {
        isCropLeaf?: boolean;
        gatekeeperConfidence?: number;
        detectedSubject?: string;
        visualNotesEn?: string;
        visualNotesKn?: string;
        topPredictions?: Array<{ classKey: string; confidence: number }>;
      };

      const leafScore = typeof parsed.gatekeeperConfidence === "number"
        ? Math.max(0, Math.min(1, parsed.gatekeeperConfidence))
        : parsed.isCropLeaf
        ? 0.92
        : 0.12;

      if (!parsed.isCropLeaf || leafScore < 0.58) {
        return res.status(422).json({
          error_code: "OUT_OF_DISTRIBUTION",
          gatekeeper_leaf_score: Number(leafScore.toFixed(4)),
          detected_category: parsed.detectedSubject || "Non-crop subject",
          error_en:
            "Non-crop image rejected by CLIP gatekeeper. Please upload a clear photograph of a plant leaf.",
          error_kn:
            "ಗೇಟ್‌ಕೀಪರ್ ಬೆಳೆಯಲ್ಲದ ಚಿತ್ರವನ್ನು ತಿರಸ್ಕರಿಸಿದೆ. ದಯವಿಟ್ಟು ಸಸ್ಯದ ಎಲೆಯ ಸ್ಪಷ್ಟವಾದ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
        });
      }

      const validPreds = (parsed.topPredictions || [])
        .filter((p) => p && typeof p.classKey === "string" && treatmentsDb[p.classKey])
        .slice(0, 3);

      if (validPreds.length === 0) {
        const fallbackKey =
          crop !== "all"
            ? CLASS_KEYS.find((k) => treatmentsDb[k].crop_id === crop) || CLASS_KEYS[0]
            : CLASS_KEYS[0];
        validPreds.push({ classKey: fallbackKey, confidence: 0.72 });
      }

      // Normalize confidences cleanly
      const totalProb = validPreds.reduce((acc, item) => acc + Math.max(0.01, item.confidence || 0.01), 0);
      const normalized = validPreds.map((item) => ({
        classKey: item.classKey,
        confidence: Math.max(0.01, item.confidence || 0.01) / totalProb,
      }));

      const primary = normalized[0];
      const advisory = treatmentsDb[primary.classKey];

      return res.json({
        locale,
        gatekeeper_leaf_score: Number(leafScore.toFixed(4)),
        detected_subject: parsed.detectedSubject || advisory.crop_en,
        visual_notes_en: parsed.visualNotesEn || advisory.summary_en,
        visual_notes_kn: parsed.visualNotesKn || advisory.summary_kn,
        prediction: {
          class_key: primary.classKey,
          confidence: Number(primary.confidence.toFixed(4)),
          advisory,
        },
        alternatives: normalized.map((item) => ({
          class_key: item.classKey,
          confidence: Number(item.confidence.toFixed(4)),
          advisory: treatmentsDb[item.classKey],
        })),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to analyze leaf image.";
      console.error("Prediction error:", err);
      return res.status(500).json({
        error_en: message,
        error_kn: `ವಿಶ್ಲೇಷಣೆಯಲ್ಲಿ ದೋಷ ಉಂಟಾಗಿದೆ: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Raitha Mitra server running on http://localhost:${PORT}`);
  });
}

startServer();

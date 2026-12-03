"""
Raitha Mitra (Farmer's Friend) — Production Flask Application
=============================================================
- Gatekeeper: OpenAI CLIP (ViT-B/32, PyTorch) rejects non-crop/non-leaf images with HTTP 422
- Classifier: TensorFlow/Keras MobileNetV2 (16 PlantVillage classes)
- Advisory:   JSON-backed organic treatments & prevention methods
- i18n:       Flask-Babel bilingual support (English 'en' and Kannada 'kn')
"""

import io
import json
import os
from pathlib import Path
from typing import Any

import clip
import numpy as np
import tensorflow as tf
import torch
from flask import Flask, jsonify, redirect, render_template, request, session, url_for
from flask_babel import Babel, gettext as _
from PIL import Image, UnidentifiedImageError

mobilenet_v2 = tf.keras.applications.mobilenet_v2

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "treatments.json"
MODEL_PATH = BASE_DIR / "models" / "mobilenetv2_plantvillage_16.keras"
CLASS_NAMES_PATH = BASE_DIR / "models" / "class_names.json"

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}
SUPPORTED_LANGUAGES = {"en": "English", "kn": "ಕನ್ನಡ"}
LEAF_CONFIDENCE_THRESHOLD = 0.58

# CLIP zero-shot prompts: crop leaf domain vs out-of-distribution categories
LEAF_PROMPTS = [
    "a close-up photograph of a plant leaf",
    "a crop leaf with disease spots or healthy foliage",
    "a botanical leaf specimen in agriculture",
]
NON_LEAF_PROMPTS = [
    "a photograph of a human face or person",
    "a car, truck, motorcycle, or vehicle",
    "an indoor room, furniture, or electronic device",
    "a building, street, landscape without close-up leaves, or screenshot",
    "an animal, bird, or cooked food dish",
]


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.environ.get("FLASK_SECRET_KEY", "raitha-mitra-prod-key-change-me")
    app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024  # 10 MB upload limit
    app.config["BABEL_DEFAULT_LOCALE"] = "en"
    app.config["BABEL_TRANSLATION_DIRECTORIES"] = str(BASE_DIR / "translations")

    def select_locale() -> str:
        lang = request.args.get("lang")
        if lang in SUPPORTED_LANGUAGES:
            session["lang"] = lang
            return lang
        if session.get("lang") in SUPPORTED_LANGUAGES:
            return session["lang"]
        return request.accept_languages.best_match(list(SUPPORTED_LANGUAGES.keys())) or "en"

    Babel(app, locale_selector=select_locale)

    with DATA_PATH.open("r", encoding="utf-8") as f:
        treatments_db: dict[str, dict[str, Any]] = json.load(f)

    if CLASS_NAMES_PATH.exists():
        with CLASS_NAMES_PATH.open("r", encoding="utf-8") as f:
            class_names: list[str] = json.load(f)
    else:
        class_names = sorted(treatments_db.keys())

    # Lazy-loaded ML singletons to keep worker startup predictable
    device = "cuda" if torch.cuda.is_available() else "cpu"
    clip_model, clip_preprocess = clip.load("ViT-B/32", device=device)
    clip_model.eval()

    with torch.no_grad():
        all_prompts = LEAF_PROMPTS + NON_LEAF_PROMPTS
        text_tokens = clip.tokenize(all_prompts).to(device)
        text_features = clip_model.encode_text(text_tokens)
        text_features = text_features / text_features.norm(dim=-1, keepdim=True)

    disease_model = None
    if MODEL_PATH.exists():
        disease_model = tf.keras.models.load_model(
            MODEL_PATH,
            custom_objects={"preprocess_input": mobilenet_v2.preprocess_input},
            compile=False,
        )

    def allowed_file(filename: str) -> bool:
        return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

    def validate_leaf_with_clip(pil_image: Image.Image) -> tuple[bool, float, str]:
        """Use CLIP ViT-B/32 as an out-of-distribution gatekeeper."""
        image_input = clip_preprocess(pil_image).unsqueeze(0).to(device)
        with torch.no_grad():
            image_features = clip_model.encode_image(image_input)
            image_features = image_features / image_features.norm(dim=-1, keepdim=True)
            logits = (100.0 * image_features @ text_features.T).softmax(dim=-1)[0]

        probs = logits.cpu().numpy()
        leaf_score = float(probs[: len(LEAF_PROMPTS)].sum())
        top_non_leaf_idx = int(np.argmax(probs[len(LEAF_PROMPTS) :]))
        detected_non_leaf = NON_LEAF_PROMPTS[top_non_leaf_idx]
        is_valid_leaf = leaf_score >= LEAF_CONFIDENCE_THRESHOLD
        return is_valid_leaf, leaf_score, detected_non_leaf

    def predict_disease(pil_image: Image.Image, selected_crop: str = "all") -> list[dict[str, Any]]:
        """Run MobileNetV2 inference and return top-3 ranked predictions."""
        if disease_model is None:
            raise RuntimeError(
                f"Trained model weights not found at {MODEL_PATH}. Run 'python train.py' first."
            )

        resized = pil_image.resize((224, 224), Image.Resampling.BILINEAR)
        arr = np.asarray(resized, dtype=np.float32)
       
        batch = np.expand_dims(arr, axis=0)

        preds = disease_model.predict(batch, verbose=0)[0]

        # Optional crop filter mask when user explicitly picks a crop in the grid
        if selected_crop and selected_crop != "all":
            mask = np.array(
                [
                    1.0 if treatments_db.get(cls_name, {}).get("crop_id") == selected_crop else 0.0
                    for cls_name in class_names
                ],
                dtype=np.float32,
            )
            preds = preds * mask
            total = float(preds.sum())
            if total > 0:
                preds = preds / total
            else:
                preds= mask / float(mask.sum())

        top_indices = np.argsort(preds)[::-1][:3]
        return [
            {"class_key": class_names[int(idx)], "confidence": float(preds[int(idx)])}
            for idx in top_indices
        ]

    @app.route("/")
    def index():
        locale = select_locale()
        crops = [
            {"id": "all", "name": _("All Crops"), "count": len(treatments_db)},
            {"id": "tomato", "name": _("Tomato"), "count": 3},
            {"id": "potato", "name": _("Potato"), "count": 3},
            {"id": "pepper", "name": _("Bell Pepper"), "count": 2},
            {"id": "corn", "name": _("Corn (Maize)"), "count": 3},
            {"id": "apple", "name": _("Apple"), "count": 3},
            {"id": "grape", "name": _("Grape"), "count": 2},
        ]
        return render_template("index.html", locale=locale, crops=crops)

    @app.route("/set-language/<lang>")
    def set_language(lang: str):
        if lang in SUPPORTED_LANGUAGES:
            session["lang"] = lang
        return redirect(request.referrer or url_for("index"))

    @app.route("/api/classes")
    def list_classes():
        locale = select_locale()
        suffix = "kn" if locale == "kn" else "en"
        items = []
        for key, entry in treatments_db.items():
            items.append(
                {
                    "class_key": key,
                    "crop_id": entry["crop_id"],
                    "crop": entry[f"crop_{suffix}"],
                    "disease": entry[f"disease_{suffix}"],
                    "pathogen": entry["pathogen"],
                    "severity": entry["severity"],
                    "is_healthy": entry["is_healthy"],
                }
            )
        return jsonify({"locale": locale, "classes": items})

    @app.route("/predict", methods=["POST"])
    def predict():
        locale = select_locale()
        suffix = "kn" if locale == "kn" else "en"

        if "image" not in request.files:
            return jsonify({"error": _("No image file provided.")}), 400

        file = request.files["image"]
        if not file.filename or not allowed_file(file.filename):
            return jsonify({"error": _("Unsupported file format. Upload JPG, PNG, or WEBP.")}), 400

        try:
            raw_bytes = file.read()
            pil_image = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
        except (UnidentifiedImageError, OSError):
            return jsonify({"error": _("Unable to decode image file.")}), 400

        # Step 1: OpenAI CLIP ViT-B/32 Gatekeeper
        is_leaf, leaf_score, detected_other = validate_leaf_with_clip(pil_image)
        if not is_leaf:
            return (
                jsonify(
                    {
                        "error_code": "OUT_OF_DISTRIBUTION",
                        "gatekeeper_leaf_score": round(leaf_score, 4),
                        "detected_category": detected_other,
                        "error": _(
                            "Non-crop image rejected by CLIP gatekeeper. Please upload a clear photograph of a plant leaf."
                        ),
                    }
                ),
                422,
            )

        # Step 2: MobileNetV2 Disease Prediction
        selected_crop = request.form.get("crop", "all")
        try:
            top_predictions = predict_disease(pil_image, selected_crop=selected_crop)
        except RuntimeError as exc:
            return jsonify({"error": str(exc)}), 503

        primary = top_predictions[0]
        advisory = treatments_db.get(primary["class_key"])
        if not advisory:
            return jsonify({"error": _("Advisory entry not found for predicted class.")}), 500

        # Step 3: Localized Organic Advisory Response
        return jsonify(
            {
                "locale": locale,
                "gatekeeper_leaf_score": round(leaf_score, 4),
                "prediction": {
                    "class_key": primary["class_key"],
                    "confidence": round(primary["confidence"], 4),
                    "crop": advisory[f"crop_{suffix}"],
                    "disease_name": advisory[f"disease_{suffix}"],
                    "pathogen": advisory["pathogen"],
                    "severity": advisory["severity"],
                    "is_healthy": advisory["is_healthy"],
                    "summary": advisory[f"summary_{suffix}"],
                    "symptoms": advisory[f"symptoms_{suffix}"],
                    "organic_treatments": advisory[f"organic_treatments_{suffix}"],
                    "prevention": advisory[f"prevention_{suffix}"],
                },
                "alternatives": [
                    {
                        "class_key": item["class_key"],
                        "disease_name": treatments_db[item["class_key"]][f"disease_{suffix}"],
                        "crop": treatments_db[item["class_key"]][f"crop_{suffix}"],
                        "confidence": round(item["confidence"], 4),
                    }
                    for item in top_predictions
                ],
            }
        )

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=False)

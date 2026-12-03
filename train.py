
import os
import json
import argparse
from pathlib import Path

import tensorflow as tf
from keras import applications, layers, models

MobileNetV2 = applications.MobileNetV2
preprocess_input = applications.mobilenet_v2.preprocess_input


# ============================================================
# 1. CONFIGURATION
# ============================================================

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
SEED = 42

INITIAL_EPOCHS = 12
FINE_TUNE_EPOCHS = 10

INITIAL_LEARNING_RATE = 1e-3
FINE_TUNE_LEARNING_RATE = 1e-5

NUM_CLASSES_REQUIRED = 15

BASE_DIR = Path(__file__).resolve().parent

DEFAULT_DATASET = (
    BASE_DIR / "dataset" / "PlantVillage" / "PlantVillage"
)

TREATMENTS_FILE = BASE_DIR / "data" / "treatments.json"
MODEL_DIR = BASE_DIR / "models"

MODEL_PATH = MODEL_DIR / "mobilenetv2_plantvillage_15.keras"
CLASS_NAMES_PATH = MODEL_DIR / "class_names.json"


# ============================================================
# 2. CHECK ENVIRONMENT
# ============================================================

def check_environment(dataset_dir):

    print("\nChecking project configuration...")

    if not dataset_dir.exists():
        raise FileNotFoundError(
            f"\nDataset folder not found:\n{dataset_dir}"
        )

    if not TREATMENTS_FILE.exists():
        raise FileNotFoundError(
            f"\nTreatment file not found:\n{TREATMENTS_FILE}"
        )

    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    print("Dataset folder: OK")
    print("Treatment file: OK")
    print("Model directory: OK")


# ============================================================
# 3. LOAD AND VALIDATE CLASS NAMES
# ============================================================

def load_class_names(dataset_dir):

    print("\nValidating dataset classes...")

    with open(TREATMENTS_FILE, "r", encoding="utf-8") as file:
        treatments = json.load(file)

    if not isinstance(treatments, dict):
        raise ValueError(
            "treatments.json must contain a JSON object."
        )

    if not treatments:
        raise ValueError(
            "treatments.json is empty."
        )

    expected_classes = sorted(treatments.keys())

    actual_classes = sorted(
        folder.name
        for folder in dataset_dir.iterdir()
        if folder.is_dir()
    )

    if len(actual_classes) != NUM_CLASSES_REQUIRED:
        raise ValueError(
            f"Expected {NUM_CLASSES_REQUIRED} dataset classes, "
            f"but found {len(actual_classes)}."
        )

    missing_from_dataset = sorted(
        set(expected_classes) - set(actual_classes)
    )

    missing_from_treatments = sorted(
        set(actual_classes) - set(expected_classes)
    )

    if missing_from_dataset or missing_from_treatments:

        print("\nCLASS MISMATCH DETECTED")

        if missing_from_dataset:
            print("\nClasses missing from dataset:")
            for name in missing_from_dataset:
                print(" -", name)

        if missing_from_treatments:
            print("\nClasses missing from treatments.json:")
            for name in missing_from_treatments:
                print(" -", name)

        raise ValueError(
            "\nDataset folder names and treatments.json keys "
            "must match exactly. Correct them before training."
        )

    print(f"\nValidated {len(expected_classes)} classes.")

    for index, class_name in enumerate(expected_classes):
        print(f"{index:02d}: {class_name}")

    return expected_classes


# ============================================================
# 4. LOAD DATASET
# ============================================================

def load_dataset(dataset_dir, class_names):

    print("\nLoading training dataset...")

    train_ds = tf.keras.utils.image_dataset_from_directory(
        dataset_dir,
        validation_split=0.20,
        subset="training",
        seed=SEED,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        label_mode="categorical",
        class_names=class_names,
        shuffle=True
    )

    val_ds = tf.keras.utils.image_dataset_from_directory(
        dataset_dir,
        validation_split=0.20,
        subset="validation",
        seed=SEED,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        label_mode="categorical",
        class_names=class_names,
        shuffle=True
    )

    print("\nTraining dataset loaded.")
    print("Training batches:", tf.data.experimental.cardinality(train_ds).numpy())
    print("Validation batches:", tf.data.experimental.cardinality(val_ds).numpy())

    # Improve input pipeline performance.
    autotune = tf.data.AUTOTUNE

    train_ds = train_ds.prefetch(buffer_size=autotune)
    val_ds = val_ds.prefetch(buffer_size=autotune)

    return train_ds, val_ds


# ============================================================
# 5. DATA AUGMENTATION
# ============================================================

def create_augmentation():

    return tf.keras.Sequential(
        [
            layers.RandomFlip("horizontal"),
            layers.RandomRotation(0.10),
            layers.RandomZoom(0.10),
            layers.RandomContrast(0.10),
        ],
        name="data_augmentation"
    )


# ============================================================
# 6. BUILD MOBILENETV2 MODEL
# ============================================================

def build_model(num_classes):

    print("\nBuilding MobileNetV2 model...")

    base_model = MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights="imagenet"
    )

    # Initially freeze the pretrained backbone.
    base_model.trainable = False

    inputs = layers.Input(
        shape=(224, 224, 3),
        name="input_image"
    )

    x = create_augmentation()(inputs)

    # MobileNetV2 preprocessing.
    x = layers.Lambda(
        preprocess_input,
        name="mobilenetv2_preprocessing"
    )(x)

    x = base_model(x, training=False)

    x = layers.GlobalAveragePooling2D()(x)

    x = layers.BatchNormalization()(x)

    x = layers.Dropout(0.40)(x)

    x = layers.Dense(
        256,
        activation="relu"
    )(x)

    x = layers.Dropout(0.30)(x)

    outputs = layers.Dense(
        num_classes,
        activation="softmax",
        name="predictions"
    )(x)

    model = models.Model(
        inputs=inputs,
        outputs=outputs,
        name="RaitaMitra_MobileNetV2"
    )

    model.compile(
        optimizer=tf.keras.optimizers.Adam(
            learning_rate=INITIAL_LEARNING_RATE
        ),
        loss="categorical_crossentropy",
        metrics=[
            "accuracy",
            tf.keras.metrics.TopKCategoricalAccuracy(
                k=3,
                name="top_3_accuracy"
            )
        ]
    )

    model.summary()

    return model, base_model


# ============================================================
# 7. TRAINING CALLBACKS
# ============================================================

def get_callbacks():

    return [
        tf.keras.callbacks.ModelCheckpoint(
            filepath=str(MODEL_PATH),
            monitor="val_accuracy",
            save_best_only=True,
            mode="max",
            verbose=1
        ),

        tf.keras.callbacks.EarlyStopping(
            monitor="val_loss",
            patience=4,
            restore_best_weights=True,
            verbose=1
        ),

        tf.keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.2,
            patience=2,
            min_lr=1e-7,
            verbose=1
        )
    ]


# ============================================================
# 8. FIRST TRAINING STAGE
# ============================================================

def initial_training(model, train_ds, val_ds):

    print("\n" + "=" * 60)
    print("STAGE 1: TRAINING CLASSIFICATION LAYERS")
    print("=" * 60)

    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=INITIAL_EPOCHS,
        callbacks=get_callbacks()
    )

    return history


# ============================================================
# 9. FINE-TUNING STAGE
# ============================================================

def fine_tune_model(model, base_model, train_ds, val_ds):

    print("\n" + "=" * 60)
    print("STAGE 2: FINE-TUNING MOBILENETV2")
    print("=" * 60)

    base_model.trainable = True

    # Freeze all but the last 40 layers.
    for layer in base_model.layers[:-40]:
        layer.trainable = False

    # Keep BatchNormalization layers frozen for stability.
    for layer in base_model.layers:
        if isinstance(layer, layers.BatchNormalization):
            layer.trainable = False

    model.compile(
        optimizer=tf.keras.optimizers.Adam(
            learning_rate=FINE_TUNE_LEARNING_RATE
        ),
        loss="categorical_crossentropy",
        metrics=[
            "accuracy",
            tf.keras.metrics.TopKCategoricalAccuracy(
                k=3,
                name="top_3_accuracy"
            )
        ]
    )

    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=FINE_TUNE_EPOCHS,
        callbacks=get_callbacks()
    )

    return history


# ============================================================
# 10. SAVE CLASS NAMES
# ============================================================

def save_class_names(class_names):

    with open(
        CLASS_NAMES_PATH,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            class_names,
            file,
            indent=4,
            ensure_ascii=False
        )

    print("\nClass names saved to:")
    print(CLASS_NAMES_PATH)


# ============================================================
# 11. EVALUATE MODEL
# ============================================================

def evaluate_model(val_ds):

    print("\n" + "=" * 60)
    print("FINAL MODEL EVALUATION")
    print("=" * 60)

    best_model = tf.keras.models.load_model(MODEL_PATH)

    results = best_model.evaluate(
        val_ds,
        verbose=1,
        return_dict=True
    )

    for metric, value in results.items():
        print(f"{metric}: {value:.4f}")

    print("\nBest model saved at:")
    print(MODEL_PATH)


# ============================================================
# 12. MAIN FUNCTION
# ============================================================

def main():

    parser = argparse.ArgumentParser(
        description="Train RaitaMitra crop disease classifier"
    )

    parser.add_argument(
        "--dataset",
        type=str,
        default=str(DEFAULT_DATASET),
        help="Path to PlantVillage dataset"
    )

    args = parser.parse_args()

    dataset_dir = Path(args.dataset).resolve()

    print("\n" + "=" * 60)
    print("RAITAMITRA CROP DISEASE TRAINING")
    print("=" * 60)

    print("TensorFlow version:", tf.__version__)
    print("Dataset path:", dataset_dir)

    # Step 1
    check_environment(dataset_dir)

    # Step 2
    class_names = load_class_names(dataset_dir)

    # Step 3
    train_ds, val_ds = load_dataset(
        dataset_dir,
        class_names
    )

    # Step 4
    model, base_model = build_model(
        num_classes=len(class_names)
    )

    # Step 5
    save_class_names(class_names)

    # Step 6
    initial_training(
        model,
        train_ds,
        val_ds
    )

    # Step 7
    fine_tune_model(
        model,
        base_model,
        train_ds,
        val_ds
    )

    # Step 8
    evaluate_model(val_ds)

    print("\n" + "=" * 60)
    print("TRAINING COMPLETED SUCCESSFULLY!")
    print("=" * 60)

    print("\nGenerated files:")
    print("1.", MODEL_PATH)
    print("2.", CLASS_NAMES_PATH)


if __name__ == "__main__":
    main()

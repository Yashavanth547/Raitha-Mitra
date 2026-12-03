"""
Raitha Mitra — MobileNetV2 Transfer Learning Script (16 PlantVillage Classes)
=============================================================================
Trains a 2-stage transfer learning classifier on top of MobileNetV2 (ImageNet weights)
for the 16 PlantVillage crop-disease classes defined in data/treatments.json.

Expected dataset layout:
dataset/
  train/
    Apple___Apple_scab/
    Apple___Black_rot/
    ... (16 class folders matching treatments.json keys)
  val/
    Apple___Apple_scab/
    ...
"""

import argparse
import json
from pathlib import Path
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau


IMG_SIZE = (224, 224)
BATCH_SIZE = 32


def load_expected_classes(treatments_path: Path) -> list[str]:
    with treatments_path.open("r", encoding="utf-8") as f:
        data = json.load(f)
    return sorted(data.keys())


def build_model(num_classes: int, dropout_rate: float = 0.35) -> tuple[tf.keras.Model, tf.keras.Model]:
    base_model = MobileNetV2(
        input_shape=(*IMG_SIZE, 3),
        include_top=False,
        weights="imagenet",
    )
    base_model.trainable = False

    data_augmentation = tf.keras.Sequential(
        [
            layers.RandomFlip("horizontal_and_vertical"),
            layers.RandomRotation(0.15),
            layers.RandomZoom(0.15),
            layers.RandomContrast(0.1),
        ],
        name="leaf_augmentation",
    )

    inputs = layers.Input(shape=(*IMG_SIZE, 3), name="leaf_image")
    x = data_augmentation(inputs)
    x = layers.Lambda(preprocess_input, name="mobilenetv2_preprocess")(x)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D(name="global_avg_pool")(x)
    x = layers.BatchNormalization()(x)
    x = layers.Dropout(dropout_rate)(x)
    x = layers.Dense(256, activation="relu")(x)
    x = layers.Dropout(0.25)(x)
    outputs = layers.Dense(num_classes, activation="softmax", name="disease_probs")(x)

    model = models.Model(inputs, outputs, name="raitha_mitra_mobilenetv2")
    return model, base_model


def train(dataset_dir: Path, output_dir: Path, epochs_head: int, epochs_finetune: int) -> None:
    treatments_path = Path(__file__).parent / "data" / "treatments.json"
    expected_classes = load_expected_classes(treatments_path)

    train_dir = dataset_dir / "train"
    val_dir = dataset_dir / "val"

    train_ds = tf.keras.utils.image_dataset_from_directory(
        train_dir,
        class_names=expected_classes,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        label_mode="categorical",
        shuffle=True,
        seed=42,
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        val_dir,
        class_names=expected_classes,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        label_mode="categorical",
        shuffle=False,
    )

    autotune = tf.data.AUTOTUNE
    train_ds = train_ds.prefetch(buffer_size=autotune)
    val_ds = val_ds.prefetch(buffer_size=autotune)

    output_dir.mkdir(parents=True, exist_ok=True)
    model_path = output_dir / "mobilenetv2_plantvillage_16.keras"
    class_index_path = output_dir / "class_names.json"

    with class_index_path.open("w", encoding="utf-8") as f:
        json.dump(expected_classes, f, indent=2)

    model, base_model = build_model(num_classes=len(expected_classes))

    # Stage 1: Train classification head with frozen MobileNetV2 backbone
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy", tf.keras.metrics.TopKCategoricalAccuracy(k=3, name="top3_acc")],
    )

    callbacks = [
        ModelCheckpoint(
            filepath=str(model_path),
            monitor="val_accuracy",
            save_best_only=True,
            verbose=1,
        ),
        EarlyStopping(
            monitor="val_loss",
            patience=5,
            restore_best_weights=True,
        ),
        ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.3,
            patience=2,
            min_lr=1e-6,
        ),
    ]

    print("[Stage 1] Training classification head (MobileNetV2 frozen)...")
    model.fit(train_ds, validation_data=val_ds, epochs=epochs_head, callbacks=callbacks)

    # Stage 2: Fine-tune top 40 layers of MobileNetV2
    base_model.trainable = True
    for layer in base_model.layers[:-40]:
        layer.trainable = False

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
        loss="categorical_crossentropy",
        metrics=["accuracy", tf.keras.metrics.TopKCategoricalAccuracy(k=3, name="top3_acc")],
    )

    print("[Stage 2] Fine-tuning top 40 MobileNetV2 layers...")
    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=epochs_head + epochs_finetune,
        initial_epoch=epochs_head,
        callbacks=callbacks,
    )

    val_loss, val_acc, val_top3 = model.evaluate(val_ds)
    print(f"Final Validation Accuracy: {val_acc:.4f} | Top-3 Accuracy: {val_top3:.4f} | Loss: {val_loss:.4f}")
    print(f"Saved model to {model_path} and class list to {class_index_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train Raitha Mitra MobileNetV2 (16 PlantVillage classes)")
    parser.add_argument("--dataset", type=Path, default=Path("dataset"), help="Path to dataset/ with train/ and val/")
    parser.add_argument("--output", type=Path, default=Path("models"), help="Directory to save trained model artifacts")
    parser.add_argument("--epochs-head", type=int, default=12, help="Epochs for frozen-backbone stage")
    parser.add_argument("--epochs-finetune", type=int, default=10, help="Epochs for fine-tuning stage")
    args = parser.parse_args()

    train(args.dataset, args.output, args.epochs_head, args.epochs_finetune)

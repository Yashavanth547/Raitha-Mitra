# Raitha Mitra — Flask + CLIP + MobileNetV2 Setup & Run Guide

## 1. Install Dependencies
```bash
cd flask_app
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 2. Extract, Update & Compile Flask-Babel `.po` Translations
Extract translatable strings into `messages.pot`:
```bash
pybabel extract -F babel.cfg -o messages.pot .
```
Initialize Kannada (`kn`) catalog (first time only — already provided at `translations/kn/LC_MESSAGES/messages.po`):
```bash
pybabel init -i messages.pot -d translations -l kn
```
Update existing `.po` files after template/code edits:
```bash
pybabel update -i messages.pot -d translations
```
Compile `.po` files into binary `.mo` catalogs required by Flask-Babel at runtime:
```bash
pybabel compile -d translations
```

## 3. Train MobileNetV2 (16 PlantVillage Classes)
Organize your PlantVillage subset under `dataset/train/<class_name>/` and `dataset/val/<class_name>/` matching the 16 keys in `data/treatments.json`, then run:
```bash
python train.py --dataset dataset --output models --epochs-head 12 --epochs-finetune 10
```

## 4. Run the Production Server
Development:
```bash
flask --app app.py run --host 0.0.0.0 --port 5000
```
Production (Gunicorn):
```bash
gunicorn -w 2 -b 0.0.0.0:5000 app:app
```

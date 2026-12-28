# EduPredict — Student Performance Prediction System

A Flask + HTML/CSS/JavaScript starter project styled to match the supplied EduPredict reference screens. It includes Home, About, Insights, Help, a light/dark theme toggle, responsive layout, and a prediction API.

## 1. Project setup

```bash
python -m venv venv
```

Activate it:

**Windows CMD**
```bat
venv\Scripts\activate
```

Install packages:
```bash
pip install -r requirements.txt
```

## 2. Connect your existing ML model

1. Put your already-trained model file inside the `model` folder.
2. Rename it to `model.pkl`, OR change `MODEL_PATH` in `config.py` to its actual filename.
3. Check the exact feature names and order used during training.
4. Update `INPUT_LABELS` and `MODEL_FEATURES` in `config.py` and update the form fields in `templates/index.html` if your model uses more or different features.
5. If you trained with a scaler/encoder or a Pipeline, use the same saved preprocessing objects. Do not retrain or change the model just for this UI.

**Important:** The screenshots show five numeric inputs. Your trained model may use additional categorical or encoded columns. The starter form cannot safely predict with a model expecting a different number/order of features. Share the model file (and scaler/encoder if saved separately), plus the training feature order, to connect it exactly.

## 3. Run

```bash
python app.py
```

Open the local address printed in the terminal (usually `http://127.0.0.1:5000`).

## 4. Current integration status

- UI: ready.
- Theme switch: ready.
- Navigation and FAQ: ready.
- Prediction API: ready to call the model.
- Actual predictions: enabled only after the correct model artifact and exact training feature order are configured. It intentionally does not show fake predictions when the model is missing.

## Folder structure

```text
EduPredict_Project/
├── app.py
├── config.py
├── requirements.txt
├── README.md
├── model/
│   └── (put your trained model here)
├── templates/
│   └── index.html
└── static/
    ├── css/style.css
    ├── js/app.js
    └── images/edupredict-logo.png
```

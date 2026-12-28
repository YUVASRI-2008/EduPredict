
from pathlib import Path

import joblib
import pandas as pd

from flask import Flask, render_template, request, jsonify

from config import MODEL_PATH, MODEL_FEATURES, MODEL_ALGORITHM

app = Flask(__name__)

MODEL_FILE = Path(__file__).parent / MODEL_PATH

model = None
model_load_error = None


# Model Evaluation Metrics
MODEL_MAE = 0.4523
MODEL_R2 = 0.7697


# Load trained ML model
def load_model():
    global model, model_load_error

    try:
        if not MODEL_FILE.exists():
            raise FileNotFoundError(
                f"Model file not found: {MODEL_FILE}"
            )

        model = joblib.load(MODEL_FILE)
        model_load_error = None

        print("ML Model Loaded Successfully!")

    except Exception as exc:
        model = None
        model_load_error = str(exc)

        print("Model Loading Error:", model_load_error)


load_model()


# Home page
@app.route("/")
def home():
    return render_template("index.html")


# Prediction API
@app.route("/api/predict", methods=["POST"])
def predict():

    if model is None:
        return jsonify({
            "ok": False,
            "message": "Model is not loaded: " + str(model_load_error)
        }), 503

    try:
        payload = request.get_json(silent=True) or {}

        # Get all 19 input values
        values = {}

        for feature in MODEL_FEATURES:
            if feature not in payload:
                raise ValueError(
                    f"Missing input: {feature}"
                )

            values[feature] = payload[feature]

        # Convert input into DataFrame
        input_data = pd.DataFrame(
            [values],
            columns=MODEL_FEATURES
        )

        # Convert numerical columns
        numeric_features = [
            "Hours_Studied",
            "Attendance",
            "Sleep_Hours",
            "Previous_Scores",
            "Tutoring_Sessions",
            "Physical_Activity"
        ]

        for column in numeric_features:
            input_data[column] = pd.to_numeric(
                input_data[column],
                errors="raise"
            )

        # Generate prediction
        prediction = float(model.predict(input_data)[0])

        prediction = max(0.0, min(100.0, prediction))

        return jsonify({
            "ok": True,
            "prediction": round(prediction, 2)
        })

    except Exception as exc:
        return jsonify({
            "ok": False,
            "message": str(exc)
        }), 400


# Model status API
@app.route("/api/model-status")
def model_status():

    return jsonify({
        "connected": model is not None,
        "message": (
            "Model loaded successfully."
            if model is not None
            else str(model_load_error)
        ),
        "algorithm": MODEL_ALGORITHM,
        "mae": MODEL_MAE,
        "r2": MODEL_R2
    })


if __name__ == "__main__":
    app.run(debug=True)

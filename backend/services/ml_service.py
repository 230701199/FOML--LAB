from pathlib import Path
from typing import Dict, Any, List

import joblib
import numpy as np

from utils.feature_extractor import extract_features


# Resolve paths relative to the backend directory.
# Training script loads from "../processed_data/confidence_model.pkl",
# so the actual files live under "ml/processed_data/".
BACKEND_DIR = Path(__file__).resolve().parent.parent
ML_DIR = BACKEND_DIR.parent / "ml"
PROCESSED_DIR = ML_DIR / "processed_data"
MODEL_PATH = PROCESSED_DIR / "confidence_model.pkl"
ENCODER_PATH = PROCESSED_DIR / "label_encoder.pkl"

_MODEL = None
_LABEL_ENCODER = None


def load_artifacts() -> None:
    """
    Load the trained model and label encoder once.
    Safe to call multiple times; subsequent calls are no-ops.
    """
    global _MODEL, _LABEL_ENCODER

    if _MODEL is not None and _LABEL_ENCODER is not None:
        return

    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
    if not ENCODER_PATH.exists():
        raise FileNotFoundError(f"Label encoder file not found at {ENCODER_PATH}")

    _MODEL = joblib.load(MODEL_PATH)
    _LABEL_ENCODER = joblib.load(ENCODER_PATH)


def _get_probabilities_dict(probabilities: np.ndarray) -> Dict[str, float]:
    """
    Map model probability outputs to human-readable labels.
    """
    assert _MODEL is not None and _LABEL_ENCODER is not None

    # Model classes_ are encoded indices; map them back via label encoder
    class_indices = _MODEL.classes_
    labels = _LABEL_ENCODER.inverse_transform(class_indices.astype(int))
    return {label: float(prob) for label, prob in zip(labels, probabilities)}


def _build_feedback(probabilities: Dict[str, float]) -> List[str]:
    """
    Build simple rule-based feedback based on probabilities.

    Rules:
    - nervous > 0.35 → "Reduce pauses"
    - confident < 0.6 → "Increase voice clarity"
    - neutral > 0.3 → "Add more energy"
    """
    feedback: List[str] = []

    nervous_prob = probabilities.get("nervous", 0.0)
    confident_prob = probabilities.get("confident", 0.0)
    neutral_prob = probabilities.get("neutral", 0.0)

    if nervous_prob > 0.35:
        feedback.append("Reduce pauses")
    if confident_prob < 0.6:
        feedback.append("Increase voice clarity")
    if neutral_prob > 0.3:
        feedback.append("Add more energy")

    # If no corrective feedback, provide a positive message
    if not feedback:
        feedback.append("Good voice clarity")

    return feedback


def predict(file_path: str) -> Dict[str, Any]:
    """
    Run inference on the given audio file.

    Returns:
        {
          "label": str,
          "confidence_score": int,
          "probabilities": {label: prob, ...},
          "feedback": [messages...]
        }
    """
    load_artifacts()
    assert _MODEL is not None and _LABEL_ENCODER is not None

    # Extract features and reshape for model
    features = extract_features(file_path)
    features_2d = features.reshape(1, -1)

    # Model predictions
    prediction_encoded = _MODEL.predict(features_2d)[0]
    probabilities_array = _MODEL.predict_proba(features_2d)[0]

    predicted_label = _LABEL_ENCODER.inverse_transform([prediction_encoded])[0]
    probabilities_dict = _get_probabilities_dict(probabilities_array)

    confident_prob = probabilities_dict.get("confident", max(probabilities_dict.values()))
    confidence_score = int(round(confident_prob * 100))

    feedback = _build_feedback(probabilities_dict)

    return {
        "label": predicted_label,
        "confidence_score": confidence_score,
        "probabilities": probabilities_dict,
        "feedback": feedback,
    }


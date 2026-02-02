import librosa
import numpy as np
import joblib

# Load model and encoder
model = joblib.load("../processed_data/confidence_model.pkl")
label_encoder = joblib.load("../processed_data/label_encoder.pkl")

# Audio file to test
AUDIO_FILE = "../test_audio2.wav"   # we will create this

# Load audio
y, sr = librosa.load(AUDIO_FILE, duration=30)

# Extract features (same as training)
mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
mfcc_mean = np.mean(mfcc, axis=1)

rms = librosa.feature.rms(y=y)
rms_mean = np.mean(rms)

zcr = librosa.feature.zero_crossing_rate(y)
zcr_mean = np.mean(zcr)

# Combine features
features = np.hstack([mfcc_mean, rms_mean, zcr_mean]).reshape(1, -1)

# Prediction
prediction = model.predict(features)[0]
probabilities = model.predict_proba(features)[0]

predicted_label = label_encoder.inverse_transform([prediction])[0]

print("\n🎯 PREDICTION RESULT")


print("Audio File Name: ",AUDIO_FILE)
print("Predicted Confidence Level:", predicted_label)

print("\n📊 Probabilities:")
for label, prob in zip(label_encoder.classes_, probabilities):
    print(f"{label}: {prob:.2f}")

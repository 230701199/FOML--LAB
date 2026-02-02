import os
import librosa
import numpy as np
import pandas as pd

DATA_PATH = "../processed_data"
OUTPUT_FILE = "../processed_data/features.csv"

labels = ["confident", "neutral", "nervous"]
data = []

for label in labels:
    folder_path = os.path.join(DATA_PATH, label)

    for file in os.listdir(folder_path):
        if not file.endswith(".wav"):
            continue

        file_path = os.path.join(folder_path, file)

        # Load audio
        y, sr = librosa.load(file_path, duration=30)

        # 1. MFCC
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        mfcc_mean = np.mean(mfcc, axis=1)

        # 2. Energy (RMS)
        rms = librosa.feature.rms(y=y)
        rms_mean = np.mean(rms)

        # 3. Zero Crossing Rate
        zcr = librosa.feature.zero_crossing_rate(y)
        zcr_mean = np.mean(zcr)

        # Combine features
        features = list(mfcc_mean)
        features.append(rms_mean)
        features.append(zcr_mean)
        features.append(label)

        data.append(features)

# Create DataFrame
columns = [f"mfcc_{i}" for i in range(1, 14)]
columns += ["energy", "zcr", "label"]

df = pd.DataFrame(data, columns=columns)

# Save to CSV
df.to_csv(OUTPUT_FILE, index=False)

print("✅ Feature extraction completed")
print("Saved to:", OUTPUT_FILE)

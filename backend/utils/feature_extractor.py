import librosa
import numpy as np


def extract_features(file_path: str) -> np.ndarray:
    """
    Extract audio features used during model training.

    Features (in this exact order):
    - 13 MFCC coefficients (mean over time)
    - RMS energy (mean)
    - Zero Crossing Rate (mean)
    """
    # Load up to 30 seconds of audio (same as training script)
    y, sr = librosa.load(file_path, duration=30)

    # MFCCs
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
    mfcc_mean = np.mean(mfcc, axis=1)

    # Energy (RMS)
    rms = librosa.feature.rms(y=y)
    rms_mean = float(np.mean(rms))

    # Zero Crossing Rate
    zcr = librosa.feature.zero_crossing_rate(y)
    zcr_mean = float(np.mean(zcr))

    # IMPORTANT: keep feature ordering consistent with training
    features = np.hstack([mfcc_mean, rms_mean, zcr_mean])

    return features


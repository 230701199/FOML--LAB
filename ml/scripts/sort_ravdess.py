import os
import shutil

# Path to raw RAVDESS data
RAW_DATA_PATH = "../raw_data/Audio_Speech_Actors_01-24"

# Output folders
OUTPUT_PATH = "../processed_data"
CONFIDENT = os.path.join(OUTPUT_PATH, "confident")
NEUTRAL = os.path.join(OUTPUT_PATH, "neutral")
NERVOUS = os.path.join(OUTPUT_PATH, "nervous")

# Create output folders if not exist
os.makedirs(CONFIDENT, exist_ok=True)
os.makedirs(NEUTRAL, exist_ok=True)
os.makedirs(NERVOUS, exist_ok=True)

# Emotion mapping
# calm (02) + happy (03) -> confident
# neutral (01) -> neutral
# fearful (06) -> nervous
EMOTION_MAP = {
    "01": "neutral",
    "02": "confident",
    "03": "confident",
    "06": "nervous"
}

file_count = 0

for actor_folder in os.listdir(RAW_DATA_PATH):
    actor_path = os.path.join(RAW_DATA_PATH, actor_folder)

    if not os.path.isdir(actor_path):
        continue

    for file in os.listdir(actor_path):
        if not file.endswith(".wav"):
            continue

        parts = file.split("-")
        emotion_code = parts[2]

        if emotion_code not in EMOTION_MAP:
            continue

        label = EMOTION_MAP[emotion_code]

        if label == "confident":
            dest = CONFIDENT
        elif label == "neutral":
            dest = NEUTRAL
        else:
            dest = NERVOUS

        src_file = os.path.join(actor_path, file)
        dst_file = os.path.join(dest, file)

        shutil.copy(src_file, dst_file)
        file_count += 1

print("✅ Sorting complete!")
print("Total files copied:", file_count)

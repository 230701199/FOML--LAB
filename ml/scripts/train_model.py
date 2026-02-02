import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
import joblib
# 1. Load dataset
data_path = "../processed_data/features.csv"
df = pd.read_csv(data_path)

print("Dataset shape:", df.shape)
print(df.head())

# 2. Split features and labels
X = df.drop("label", axis=1)
y = df["label"]

# 3. Encode labels (text -> numbers)
label_encoder = LabelEncoder()
y_encoded = label_encoder.fit_transform(y)

print("Label mapping:")
for i, label in enumerate(label_encoder.classes_):
    print(i, "->", label)

# 4. Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y_encoded, test_size=0.2, random_state=42
)

# 5. Train model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

model.fit(X_train, y_train)

# 6. Predictions
y_pred = model.predict(X_test)

# 7. Evaluation
accuracy = accuracy_score(y_test, y_pred)
print("\n✅ Model trained successfully")
print("Accuracy:", accuracy)

print("\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=label_encoder.classes_))


# Save model and label encoder
joblib.dump(model, "../processed_data/confidence_model.pkl")
joblib.dump(label_encoder, "../processed_data/label_encoder.pkl")

print("💾 Model and label encoder saved successfully")
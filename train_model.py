import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import recall_score, roc_auc_score
from xgboost import XGBClassifier
import joblib

df = pd.read_csv("data/ai4i2020.csv")

# Rename columns to remove brackets (XGBoost does not allow [ or ] in feature names)
df = df.rename(columns={
    "Air temperature [K]": "Air temperature",
    "Process temperature [K]": "Process temperature",
    "Rotational speed [rpm]": "Rotational speed",
    "Torque [Nm]": "Torque",
    "Tool wear [min]": "Tool wear",
})

features = [
    "Air temperature",
    "Process temperature",
    "Rotational speed",
    "Torque",
    "Tool wear",
]

X = df[features]
y = df["Machine failure"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = XGBClassifier(
    n_estimators=200,
    max_depth=6,
    learning_rate=0.1,
    eval_metric="logloss",
    random_state=42
)
model.fit(X_train, y_train)

preds = model.predict(X_test)
probs = model.predict_proba(X_test)[:, 1]

print("Recall:", round(recall_score(y_test, preds), 3))
print("ROC-AUC:", round(roc_auc_score(y_test, probs), 3))

joblib.dump(model, "electricity_model.pkl")
print("Model saved as electricity_model.pkl")
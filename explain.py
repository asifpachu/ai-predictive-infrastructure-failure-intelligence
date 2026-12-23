import joblib
import pandas as pd
import shap

model = joblib.load("electricity_model.pkl")

features = [
    "Air temperature",
    "Process temperature",
    "Rotational speed",
    "Torque",
    "Tool wear",
]

# One sample reading
sample = pd.DataFrame([{
    "Air temperature": 302.5,
    "Process temperature": 310.2,
    "Rotational speed": 1450,
    "Torque": 65.0,
    "Tool wear": 220,
}])

risk = model.predict_proba(sample)[0][1]
print(f"Failure risk: {risk:.2%}")

explainer = shap.TreeExplainer(model)
shap_values = explainer.shap_values(sample)

print("\nFeature contributions (positive = pushes toward failure):")
for feat, val in zip(features, shap_values[0]):
    print(f"  {feat}: {val:+.4f}")
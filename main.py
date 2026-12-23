from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import shap

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("electricity_model.pkl")
explainer = shap.TreeExplainer(model)

MODEL_FEATURES = [
    "Air temperature",
    "Process temperature",
    "Rotational speed",
    "Torque",
    "Tool wear",
]

class Sample(BaseModel):
    Air_temperature: float
    Process_temperature: float
    Rotational_speed: float
    Torque: float
    Tool_wear: float

def get_recommendation(shap_dict):
    top_feature = max(shap_dict, key=shap_dict.get)
    recs = {
        "Torque": "Torque anomaly detected. Check motor load and mechanical alignment.",
        "Electrical Load": "Electrical load anomaly detected. Check load balancing and breaker status.",
        "Cutting Torque": "Cutting torque anomaly detected. Inspect spindle load and tool alignment.",
        "Flow Resistance": "Flow resistance anomaly detected. Check pipe blockage or valve restrictions.",
        "Packet Load": "Packet load anomaly detected. Inspect network congestion and routing capacity.",

        "Tool wear": "Tool wear is high. Inspect/replace tool within 48 hours.",
        "Insulation Age": "Insulation aging detected. Schedule insulation resistance test.",
        "Pump Wear": "Pump wear is high. Inspect impeller and bearings within 48 hours.",
        "Uptime Hours": "Extended uptime detected. Schedule maintenance window and reboot checks.",
        "Tool Wear": "Tool wear is high. Inspect/replace cutting tool within 48 hours.",

        "Air temperature": "Air temperature elevated. Check cooling system and ventilation.",
        "Transformer Temp": "Transformer temperature elevated. Check cooling and oil levels.",
        "Water Temp": "Water temperature elevated. Inspect cooling and intake conditions.",
        "Device Temp": "Device temperature elevated. Check chassis airflow and fan status.",
        "Ambient Temp": "Ambient temperature elevated. Verify room cooling.",

        "Process temperature": "Process temperature elevated. Verify heat dissipation.",
        "Coil Temp": "Coil temperature elevated. Inspect insulation and cooling.",
        "Pipe Pressure": "Pipe pressure abnormal. Inspect pressure regulators and leaks.",
        "CPU Temp": "CPU temperature elevated. Check cooling and workload.",
        "Process Temp": "Process temperature elevated. Verify heat dissipation.",

        "Rotational speed": "Rotational speed abnormal. Inspect bearings and drive system.",
        "Generator RPM": "Generator RPM abnormal. Check governor and drive coupling.",
        "Pump RPM": "Pump RPM abnormal. Inspect motor coupling and impeller balance.",
        "Traffic Rate": "Traffic rate abnormal. Check bandwidth saturation and QoS.",
        "Spindle RPM": "Spindle RPM abnormal. Inspect spindle bearings and drive.",
    }
    return recs.get(top_feature, "Inspect equipment.")

@app.get("/api/devices/{domain}")
def get_devices(domain: str):
    data = {
        "electricity": [
            {"id": "E-001", "name": "Transformer A1", "risk": "HIGH", "score": 0.92},
            {"id": "E-002", "name": "Generator B2", "risk": "MEDIUM", "score": 0.55},
            {"id": "E-003", "name": "Motor C3", "risk": "LOW", "score": 0.12},
        ],
        "water": [
            {"id": "W-001", "name": "Pump Station 1", "risk": "HIGH", "score": 0.88},
            {"id": "W-002", "name": "Main Pipeline", "risk": "MEDIUM", "score": 0.48},
            {"id": "W-003", "name": "Treatment Unit", "risk": "LOW", "score": 0.15},
        ],
        "network": [
            {"id": "N-001", "name": "Core Router R1", "risk": "HIGH", "score": 0.85},
            {"id": "N-002", "name": "Edge Switch S2", "risk": "MEDIUM", "score": 0.52},
            {"id": "N-003", "name": "Access Point A3", "risk": "LOW", "score": 0.10},
        ],
        "industrial": [
            {"id": "I-001", "name": "CNC Machine 1", "risk": "HIGH", "score": 0.90},
            {"id": "I-002", "name": "Conveyor Belt 2", "risk": "MEDIUM", "score": 0.50},
            {"id": "I-003", "name": "Robotic Arm 3", "risk": "LOW", "score": 0.14},
        ],
    }
    return data.get(domain, data["electricity"])

@app.post("/api/predict/{domain}")
def predict(domain: str, sample: Sample):
    df = pd.DataFrame([{
        "Air temperature": sample.Air_temperature,
        "Process temperature": sample.Process_temperature,
        "Rotational speed": sample.Rotational_speed,
        "Torque": sample.Torque,
        "Tool wear": sample.Tool_wear,
    }])

    risk = float(model.predict_proba(df)[0][1])
    shap_vals = explainer.shap_values(df)[0]
    shap_dict = {f: float(v) for f, v in zip(MODEL_FEATURES, shap_vals)}

    domain_labels = {
        "electricity": {
            "Air temperature": "Transformer Temp",
            "Process temperature": "Coil Temp",
            "Rotational speed": "Generator RPM",
            "Torque": "Electrical Load",
            "Tool wear": "Insulation Age",
        },
        "water": {
            "Air temperature": "Water Temp",
            "Process temperature": "Pipe Pressure",
            "Rotational speed": "Pump RPM",
            "Torque": "Flow Resistance",
            "Tool wear": "Pump Wear",
        },
        "network": {
            "Air temperature": "Device Temp",
            "Process temperature": "CPU Temp",
            "Rotational speed": "Traffic Rate",
            "Torque": "Packet Load",
            "Tool wear": "Uptime Hours",
        },
        "industrial": {
            "Air temperature": "Ambient Temp",
            "Process temperature": "Process Temp",
            "Rotational speed": "Spindle RPM",
            "Torque": "Cutting Torque",
            "Tool wear": "Tool Wear",
        },
    }

    labels = domain_labels.get(domain, domain_labels["electricity"])
    labelled_shap = {labels[k]: v for k, v in shap_dict.items()}

    return {
        "risk_score": round(risk, 3),
        "risk_level": "HIGH" if risk > 0.7 else "MEDIUM" if risk > 0.4 else "LOW",
        "shap": labelled_shap,
        "recommendation": get_recommendation(labelled_shap),
    }
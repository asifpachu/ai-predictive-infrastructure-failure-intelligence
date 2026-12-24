# AI-Powered Predictive Infrastructure Failure Intelligence

An AI-powered software system that predicts potential infrastructure failures before they occur across four domains: **Electricity, Water, Network/IT, and Industrial**.

## Overview

Unexpected failures in critical infrastructure cause downtime, safety hazards, and costly emergency repairs. This system analyzes operational data using Machine Learning (XGBoost), explains predictions using Explainable AI (SHAP), and provides actionable preventive maintenance recommendations through a unified React dashboard.

Historical training data is sourced from the real-world **AI4I 2020 Predictive Maintenance Dataset** (UCI ML Repository, 10,000 rows), while live telemetry is simulated through interactive dashboard sliders without requiring physical sensors or hardware.

## Key Features

- **Failure Risk Prediction** — XGBoost classifier (ROC-AUC **0.975**, Recall **0.706**)
- **Explainable AI** — TreeSHAP per-prediction feature contributions
- **Multi-Domain Support** — Electricity, Water, Network/IT, and Industrial
- **Interactive Dashboard** — Live sensor sliders, presets, Plotly SHAP chart, KPI cards
- **Actionable Maintenance Recommendations** — Rule-guided from top SHAP driver
- **REST API** — FastAPI endpoints with Swagger UI
- **No Hardware Required** — Simulated telemetry matches the project scope

## Tech Stack

- **Backend:** Python, FastAPI, Uvicorn, XGBoost, Scikit-learn, SHAP, Pandas, NumPy, Joblib
- **Frontend:** React.js, Vite, Axios, Plotly.js-dist, HTML, CSS
- **Dataset:** AI4I 2020 Predictive Maintenance Dataset (UCI)
- **Tools:** VS Code, Jupyter Notebook, Git

## Project Structure

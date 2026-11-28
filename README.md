# AEROSENSE
### AI-Based Aircraft Anomaly Detection & Predictive Maintenance

**Developed by Team Afterburnes**

Applied Predictive Analysis | B.Tech AI & Data Science

---

![Python](https://img.shields.io/badge/Python-ML-blue)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![Three.js](https://img.shields.io/badge/Three.js-3D-black)
![Isolation Forest](https://img.shields.io/badge/Isolation_Forest-AI-green)
![Vercel](https://img.shields.io/badge/Vercel-Deployed-black)
![Status](https://img.shields.io/badge/Status-Operational-brightgreen)

## Live Demonstration

**Website:** https://aero-sense-ai-ten.vercel.app/

**Repository:** https://github.com/udaybhushansingh/AeroSense-AI

---

## 1. Project Overview

AEROSENSE is an AI-powered aircraft anomaly detection
and predictive maintenance platform designed to identify
unusual engine operating conditions using multivariate
time-series sensor data.

The system combines machine learning, predictive
analytics, interactive 3D visualization and engineering
diagnostics into a unified monitoring dashboard.

The platform uses the NASA C-MAPSS simulated turbofan
dataset and an Isolation Forest model to identify
abnormal operating observations.

## 2. Project Objectives

- Detect abnormal engine operating conditions.
- Analyse multivariate time-series sensor data.
- Identify unusual patterns in engine performance.
- Visualize engine health and operating parameters.
- Support predictive maintenance decision-making.
- Generate automated diagnostic reports.
- Demonstrate interactive aircraft and engine inspection.

## 3. Key Features

- Military-inspired startup animation.
- Interactive Su-57 aircraft visualization.
- Animated representative turbofan engine.
- Exterior, cutaway and exploded engine views.
- Component-level sensor inspection.
- AI-based anomaly detection.
- Interactive telemetry graphs.
- Operating cycle playback.
- Remaining Useful Life visualization.
- Fleet-level health monitoring.
- Sensor deviation diagnostics.
- Anomaly event history.
- Automated PDF report generation.
- Model performance visualization.
- Cloud-hosted web application.

## 4. System Architecture

```mermaid
flowchart TD
    A[NASA C-MAPSS Dataset] --> B[Data Preprocessing]
    B --> C[Time-Series Feature Engineering]
    C --> D[Engine-Level Train Test Split]
    D --> E[StandardScaler]
    E --> F[Isolation Forest]
    F --> G[Anomaly Detection]
    G --> H[Model Evaluation]
    G --> I[JSON Export]
    H --> I
    I --> J[React Dashboard]
    J --> K[3D Aircraft Visualization]
    J --> L[Engine Diagnostics]
    J --> M[Fleet Analytics]
    J --> N[PDF Reports]
    J --> O[Vercel Deployment]
```

## 5. Dataset

| Parameter | Description |
|---|---|
| Dataset | NASA C-MAPSS FD001 |
| Domain | Turbofan engine degradation |
| Total engines | 100 |
| Total observations | 20,631 |
| Sensor channels | 21 |
| Operational settings | 3 |
| Training engines | 80 |
| Testing engines | 20 |
| Test observations | 4,070 |

The dataset contains simulated run-to-failure
operating histories of turbofan engines.

## 6. Machine Learning Methodology

### Data Preprocessing

- Dataset loading and column identification.
- Identification of non-varying sensor channels.
- Engine-wise data organization.
- Sensor feature selection.
- Feature standardization.

### Feature Engineering

Time-series features include:

- Original sensor readings.
- Rolling mean.
- Rolling standard deviation.
- Sensor reading changes.

Rolling features are calculated independently
for each engine using a window of five cycles.

### Isolation Forest

Isolation Forest is an unsupervised machine learning
algorithm that detects anomalies by isolating unusual
observations through randomized decision trees.

| Model Parameter | Configuration |
|---|---|
| Algorithm | Isolation Forest |
| Learning type | Unsupervised |
| Estimators | 200 |
| Contamination assumption | 5% |
| Feature scaling | StandardScaler |
| Data splitting | Engine-level 80:20 |

### Anomaly Classification

- Prediction 1: Normal observation.
- Prediction -1: Anomalous observation.
- Negative decision score: Flagged anomaly.
- Positive decision score: Normal region.

## 7. Model Performance

Evaluation uses recorded Remaining Useful Life
below 30 cycles as a degradation proxy.

| Evaluation Metric | Result |
|---|---:|
| Proxy accuracy | 86.90% |
| Precision | 65.30% |
| Recall | 23.83% |
| F1 Score | 34.92% |
| ROC-AUC | 0.8962 |
| Test observations | 4,070 |
| Flagged observations | 219 |
| Normal observations | 3,851 |

### Confusion Matrix

| Actual / Predicted | Normal | Anomaly |
|---|---:|---:|
| Normal proxy | 3394 | 76 |
| Degradation proxy | 457 | 143 |

These metrics measure agreement with a degradation
proxy rather than verified mechanical fault labels.

The relatively low recall indicates that many
late-life observations are not flagged by the
selected anomaly detection threshold.

## 8. Technology Stack

### Artificial Intelligence

- Python
- Pandas
- NumPy
- Scikit-learn
- Isolation Forest
- StandardScaler
- Matplotlib
- Seaborn
- Google Colab

### Frontend Development

- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### 3D Visualization

- Three.js
- React Three Fiber
- React Three Drei
- GLB aircraft model

### Reporting

- jsPDF
- jsPDF AutoTable

### Version Control and Deployment

- Git
- GitHub
- Vercel

## 9. Project Structure

```text
AeroSense-AI/
|
|-- ml/
|   |-- AeroSense_Model_Training.ipynb
|   |-- models/
|       |-- isolation_forest.pkl
|       |-- scaler.pkl
|       |-- features.pkl
|
|-- public/
|   |-- aircraft_data.json
|   |-- model_metrics.json
|   |-- fighter.glb
|
|-- src/
|   |-- App.jsx
|   |-- App.css
|   |-- Aircraft.jsx
|   |-- Engine.jsx
|   |-- Diagnostics.jsx
|   |-- Fleet.jsx
|   |-- AIModel.jsx
|   |-- Report.jsx
|   |-- Sidebar.jsx
|   |-- LoadingScreen.jsx
|   |-- LoadingScreen.css
|   |-- main.jsx
|   |-- index.css
|
|-- package.json
|-- vite.config.js
|-- README.md
|-- .gitignore
```

## 10. Installation and Local Execution

### Clone the Repository

```bash
git clone https://github.com/udaybhushansingh/AeroSense-AI.git
cd AeroSense-AI
```

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

Open the localhost URL displayed in the terminal.

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## 11. Machine Learning Execution

Open the following notebook in Google Colab
or a compatible Jupyter environment:

```text
ml/AeroSense_Model_Training.ipynb
```

Provide the NASA C-MAPSS FD001 training dataset
when requested by the notebook.

Execute the notebook sequentially to reproduce
the preprocessing, feature engineering, model
training, evaluation and exported predictions.

The trained model, scaler and feature definitions
are available in the ml/models directory.

## 12. Applications

- Aircraft predictive maintenance research.
- Industrial equipment anomaly detection.
- Engine health monitoring.
- Sensor-based condition monitoring.
- Engineering diagnostics.
- Aerospace analytics education.

## 13. Technical Limitations

- The dataset contains simulated turbofan telemetry,
  not actual Su-57 aircraft sensor measurements.
- The aircraft is used as a visualization platform.
- The engine cutaway is a representative model,
  not an exact engineering replica.
- The dashboard displays precomputed model outputs,
  rather than real-time server-side ML inference.
- Recorded RUL is derived from known dataset lifespan
  and is not independently predicted by the model.
- Anomaly flags do not establish confirmed mechanical
  faults or component failures.
- Model performance is evaluated using proxy labels.
- The system is an academic prototype and is not
  certified for operational aviation use.

## 14. Future Scope

- Real-time sensor data integration.
- FastAPI-based model inference service.
- LSTM-based Remaining Useful Life prediction.
- Deep learning anomaly detection.
- Autoencoder-based sensor monitoring.
- Improved fault classification.
- Explainable artificial intelligence.
- Digital twin integration.
- Cloud-based predictive maintenance infrastructure.

## 15. Credits and Attribution

### Dataset

NASA C-MAPSS Turbofan Engine Degradation Dataset.

### Aircraft Model

Sukhoi Su-57 Felon by andertan.

Source:
https://sketchfab.com/3d-models/sukhoi-su-57-felon-09d546b4355c4fa6882ca46e05069bee

License:
Creative Commons Attribution 4.0 International.

https://creativecommons.org/licenses/by/4.0/

## 16. Development Team

**Team Afterburnes**

B.Tech Artificial Intelligence & Data Science

Galgotias University

Course: Applied Predictive Analysis

---

### AEROSENSE

**Intelligent Monitoring. Predictive Insights. Aviation Analytics.**

Academic Project | 2026
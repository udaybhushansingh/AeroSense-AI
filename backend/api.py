
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import pandas as pd
import numpy as np
import io
import json

app = FastAPI(title="AeroSense AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:4173"
    ],
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "status": "online",
        "system": "AeroSense AI Backend"
    }


@app.post("/analyze")
def analyze(file: UploadFile = File(...)):
    try:
        content = file.file.read()

        df = pd.read_csv(
            io.BytesIO(content),
            sep=r"\s+",
            header=None
        )

        if df.shape[1] != 26:
            raise ValueError(
                "Expected 26 NASA C-MAPSS columns."
            )

        df.columns = (
                ["engine_id", "cycle"]
                + [f"setting_{i}" for i in range(1, 4)]
                + [f"sensor_{i}" for i in range(1, 22)]
        )

        df = df.apply(pd.to_numeric, errors="raise")

        if not np.isfinite(df.to_numpy()).all():
            raise ValueError("Invalid sensor values.")

        if len(df) < 10:
            raise ValueError("Insufficient observations.")

        for col in ["engine_id", "cycle"]:
            if ((df[col] <= 0) |
                (df[col] % 1 != 0)).any():
                raise ValueError("Invalid engine ID or cycle.")

            df[col] = df[col].astype(int)

        if df.duplicated(["engine_id", "cycle"]).any():
            raise ValueError("Duplicate engine cycles.")

        df = df.sort_values(
            ["engine_id", "cycle"]
        ).reset_index(drop=True)

        sensors = [
            f"sensor_{i}"
            for i in range(1, 22)
            if df[f"sensor_{i}"].std() > 1e-8
        ]

        if not sensors:
            raise ValueError("No varying sensor signals.")

        features = df[sensors].copy()

        for sensor in sensors:
            group = df.groupby("engine_id")[sensor]

            features[f"{sensor}_mean"] = group.transform(
                lambda x: x.rolling(5, min_periods=1).mean()
            )

            features[f"{sensor}_std"] = group.transform(
                lambda x: x.rolling(5, min_periods=1).std()
            ).fillna(0)

            features[f"{sensor}_change"] = (
                group.diff().fillna(0)
            )

        scaler = StandardScaler()
        X = scaler.fit_transform(features)

        model = IsolationForest(
            n_estimators=200,
            contamination=0.05,
            random_state=42,
            n_jobs=-1
        )

        df["anomaly"] = model.fit_predict(X)
        df["anomaly_score"] = model.decision_function(X)

        df["status"] = np.where(
            df["anomaly"] == -1,
            "anomaly",
            "normal"
        )

        df["RUL"] = None

        return json.loads(
            df.to_json(orient="records")
        )

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

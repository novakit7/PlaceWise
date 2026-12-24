import os
import joblib
from fastapi import FastAPI
from app.schemas import StudentData
from app.predict import predict_student
import io
import pandas as pd

from fastapi import UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse

from app.predict import predict_student, predict_bulk

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "placement_pipeline.joblib"
)

model = joblib.load(MODEL_PATH)

app = FastAPI(
    title="PlaceWise API",
    description="Student Placement Prediction System",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to PlaceWise API",
        "status": "running"
    }

@app.post("/predict")
def predict(data: StudentData):
    return predict_student(data, model)

@app.post("/predict/file")
async def predict_file(file: UploadFile = File(...)):

    # Check file extension
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file"
        )

    # Read uploaded CSV
    try:
        df = pd.read_csv(file.file)
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Invalid CSV file"
        )

    # Required model features
    required_columns = [
        "CGPA",
        "Internships",
        "Projects",
        "Workshops/Certifications",
        "AptitudeTestScore",
        "SoftSkillsRating",
        "ExtracurricularActivities",
        "PlacementTraining",
        "SSC_Marks",
        "HSC_Marks"
    ]

    # Check missing columns
    missing_columns = [
        col for col in required_columns
        if col not in df.columns
    ]

    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Missing required columns",
                "missing_columns": missing_columns
            }
        )

    # Keep original CSV and predict using only model features
    result_df = df.copy()
    predictions_df = predict_bulk(
        df[required_columns].copy(),
        model
    )

    # Add prediction results
    result_df["Prediction"] = predictions_df["Prediction"]
    result_df["PlacementProbability"] = (
        predictions_df["PlacementProbability"]
    )

    # Convert result to CSV
    output = io.StringIO()
    result_df.to_csv(output, index=False)
    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition":
            'attachment; filename="placement_predictions.csv"'
        }
    )
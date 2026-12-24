import io
import os

import joblib
import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from pydantic import ValidationError

from app.predict import FEATURE_COLUMNS, predict_bulk, predict_student
from app.schemas import StudentData

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "models", "placement_pipeline.joblib")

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
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a CSV file")

    try:
        df = pd.read_csv(file.file)
    except pd.errors.EmptyDataError as exc:
        raise HTTPException(status_code=400, detail="CSV file is empty") from exc
    except (pd.errors.ParserError, UnicodeDecodeError) as exc:
        raise HTTPException(
            status_code=400,
            detail="Invalid CSV file"
        ) from exc

    missing_columns = [
        column for column in FEATURE_COLUMNS if column not in df.columns
    ]
    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Missing required columns",
                "missing_columns": missing_columns
            }
        )

    if df.empty:
        raise HTTPException(
            status_code=400,
            detail="CSV file must contain at least one student record"
        )

    result_columns = {"Prediction", "PlacementProbability"}
    conflicting_columns = result_columns.intersection(df.columns)
    if conflicting_columns:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "CSV contains reserved prediction column names",
                "columns": sorted(conflicting_columns)
            }
        )

    feature_records = []
    for row_number, row in enumerate(df.to_dict(orient="records"), start=2):
        student_values = {column: row[column] for column in FEATURE_COLUMNS}
        student_values["workshops_certifications"] = student_values.pop(
            "Workshops/Certifications"
        )

        try:
            student = StudentData.model_validate(student_values)
        except ValidationError as exc:
            error = exc.errors(include_input=False)[0]
            raise HTTPException(
                status_code=400,
                detail={
                    "message": "Invalid student data in CSV",
                    "row": row_number,
                    "column": str(error["loc"][0]),
                    "error": error["msg"]
                }
            ) from exc

        student_features = student.model_dump()
        student_features["Workshops/Certifications"] = student_features.pop(
            "workshops_certifications"
        )
        feature_records.append(student_features)

    predictions_df = predict_bulk(
        pd.DataFrame(feature_records, columns=FEATURE_COLUMNS),
        model
    )
    result_df = df.copy()
    result_df["Prediction"] = predictions_df["Prediction"]
    result_df["PlacementProbability"] = predictions_df[
        "PlacementProbability"
    ]

    output = io.StringIO()
    result_df.to_csv(output, index=False)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": 'attachment; filename="placement_predictions.csv"'
        }
    )
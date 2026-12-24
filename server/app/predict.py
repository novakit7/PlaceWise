import pandas as pd

FEATURE_COLUMNS = [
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


def predict_student(student_data, model):
    data = student_data.model_dump()
    data["Workshops/Certifications"] = data.pop(
        "workshops_certifications"
    )
    input_df = pd.DataFrame([data], columns=FEATURE_COLUMNS)
    prediction = model.predict(input_df)[0]
    probabilities = model.predict_proba(input_df)[0]
    placed_index = list(model.classes_).index("Placed")
    placement_probability = probabilities[placed_index]

    return {
        "prediction": str(prediction),
        "placement_probability": round(
            float(placement_probability), 4
        )
    }


def predict_bulk(df, model):
    predictions = model.predict(df)
    probabilities = model.predict_proba(df)
    placed_index = list(model.classes_).index("Placed")
    df["Prediction"] = predictions
    df["PlacementProbability"] = probabilities[:, placed_index]
    df["PlacementProbability"] = df["PlacementProbability"].round(4)

    return df


import pandas as pd


def predict_student(student_data, model):

    # Convert input data into dictionary
    data = student_data.model_dump()

    # Match the original dataset column name
    data["Workshops/Certifications"] = data.pop(
        "workshops_certifications"
    )

    # Convert dictionary into DataFrame
    input_df = pd.DataFrame([data])

    # Generate prediction
    prediction = model.predict(input_df)[0]

    # Get placement probability
    probabilities = model.predict_proba(input_df)[0]

    placed_index = list(model.classes_).index("Placed")

    placement_probability = probabilities[placed_index]

    return {
        "prediction": prediction,
        "placement_probability": round(
            float(placement_probability), 4
        )
    }


def predict_bulk(df, model):

    # Generate predictions
    predictions = model.predict(df)

    # Generate probabilities
    probabilities = model.predict_proba(df)

    # Find Placed class index
    placed_index = list(model.classes_).index("Placed")

    # Add results to dataframe
    df["Prediction"] = predictions

    df["PlacementProbability"] = probabilities[:, placed_index]

    df["PlacementProbability"] = (
        df["PlacementProbability"].round(4)
    )

    return df


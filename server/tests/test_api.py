import io
import unittest

import pandas as pd
from fastapi.testclient import TestClient

from app.main import app, model
from app.predict import FEATURE_COLUMNS


def student_payload(**overrides):
    payload = {
        "CGPA": 8.0,
        "Internships": 1,
        "Projects": 2,
        "workshops_certifications": 1,
        "AptitudeTestScore": 75,
        "SoftSkillsRating": 4.0,
        "ExtracurricularActivities": "Yes",
        "PlacementTraining": "Yes",
        "SSC_Marks": 80,
        "HSC_Marks": 80
    }
    payload.update(overrides)
    return payload


def student_csv(rows, extra_columns=""):
    headers = [
        "StudentID",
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
    if extra_columns:
        headers.append(extra_columns)

    records = [
        [101, 8.0, 1, 2, 1, 75, 4.0, "Yes", "Yes", 80, 80],
        [102, 7.0, 0, 1, 0, 65, 3.5, "No", "No", 70, 72]
    ]
    if extra_columns:
        records[0].append("first")
        records[1].append("second")

    output = io.StringIO()
    output.write(",".join(headers) + "\n")
    rows_to_write = records if rows is None else rows
    for row in rows_to_write:
        output.write(",".join(str(value) for value in row) + "\n")
    return output.getvalue()


class PredictionApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_root_reports_running_status(self):
        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {
            "message": "Welcome to PlaceWise API",
            "status": "running"
        })

    def test_single_prediction_and_placed_probability(self):
        payload = student_payload()
        response = self.client.post("/predict", json=payload)

        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(set(body), {"prediction", "placement_probability"})
        self.assertIn(body["prediction"], {"Placed", "NotPlaced"})
        self.assertGreaterEqual(body["placement_probability"], 0)
        self.assertLessEqual(body["placement_probability"], 1)

        features = dict(payload)
        features["Workshops/Certifications"] = features.pop(
            "workshops_certifications"
        )
        input_df = pd.DataFrame([features], columns=FEATURE_COLUMNS)
        placed_index = list(model.classes_).index("Placed")
        expected_probability = model.predict_proba(input_df)[0][placed_index]
        self.assertAlmostEqual(
            body["placement_probability"],
            round(float(expected_probability), 4)
        )
        self.assertEqual(body["prediction"], str(model.predict(input_df)[0]))

    def test_single_prediction_rejects_missing_field(self):
        payload = student_payload()
        payload.pop("CGPA")

        response = self.client.post("/predict", json=payload)

        self.assertEqual(response.status_code, 422)

    def test_single_prediction_rejects_invalid_type_and_category(self):
        invalid_type = student_payload(CGPA="not-a-number")
        invalid_category = student_payload(PlacementTraining="sometimes")

        type_response = self.client.post("/predict", json=invalid_type)
        category_response = self.client.post("/predict", json=invalid_category)

        self.assertEqual(type_response.status_code, 422)
        self.assertEqual(category_response.status_code, 422)

    def test_single_prediction_rejects_out_of_range_values(self):
        out_of_range = student_payload(SSC_Marks=101)

        range_response = self.client.post("/predict", json=out_of_range)

        self.assertEqual(range_response.status_code, 422)

    def test_bulk_prediction_preserves_columns_and_adds_results(self):
        original = student_csv(None, extra_columns="Notes")
        response = self.client.post(
            "/predict/file",
            files={"file": ("students.csv", original.encode(), "text/csv")}
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("text/csv", response.headers["content-type"])
        self.assertIn(
            'filename="placement_predictions.csv"',
            response.headers["content-disposition"]
        )
        result = pd.read_csv(io.StringIO(response.text))
        self.assertEqual(
            list(result.columns),
            [
                "StudentID",
                *FEATURE_COLUMNS,
                "Notes",
                "Prediction",
                "PlacementProbability"
            ]
        )
        self.assertEqual(result["StudentID"].tolist(), [101, 102])
        self.assertEqual(result["Notes"].tolist(), ["first", "second"])
        self.assertEqual(len(result), 2)
        self.assertTrue(result["PlacementProbability"].between(0, 1).all())

        model_input = result[FEATURE_COLUMNS]
        placed_index = list(model.classes_).index("Placed")
        expected_probabilities = model.predict_proba(model_input)[:, placed_index]
        self.assertEqual(
            result["Prediction"].tolist(),
            model.predict(model_input).tolist()
        )
        self.assertEqual(
            result["PlacementProbability"].tolist(),
            [round(float(value), 4) for value in expected_probabilities]
        )

    def test_bulk_prediction_rejects_missing_required_column(self):
        response = self.client.post(
            "/predict/file",
            files={
                "file": (
                    "students.csv",
                    b"CGPA,Internships\n8,1\n",
                    "text/csv"
                )
            }
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("missing_columns", response.json()["detail"])

    def test_bulk_prediction_rejects_non_csv_extension(self):
        response = self.client.post(
            "/predict/file",
            files={"file": ("students.txt", b"not csv", "text/plain")}
        )

        self.assertEqual(response.status_code, 400)

    def test_bulk_prediction_rejects_empty_and_zero_row_csv(self):
        empty = self.client.post(
            "/predict/file",
            files={"file": ("empty.csv", b"", "text/csv")}
        )
        no_records = self.client.post(
            "/predict/file",
            files={
                "file": (
                    "no-records.csv",
                    ",".join(FEATURE_COLUMNS).encode(),
                    "text/csv"
                )
            }
        )

        self.assertEqual(empty.status_code, 400)
        self.assertEqual(no_records.status_code, 400)
        self.assertIn("at least one", no_records.json()["detail"])

    def test_bulk_prediction_rejects_malformed_csv(self):
        response = self.client.post(
            "/predict/file",
            files={
                "file": (
                    "malformed.csv",
                    b"one,two\n1,2\n3,4,5\n",
                    "text/csv"
                )
            }
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["detail"], "Invalid CSV file")

    def test_bulk_prediction_rejects_missing_and_invalid_feature_values(self):
        invalid_rows = [
            "1,8,,2,1,75,4,Yes,Yes,80,80",
            "1,nan,1,2,1,75,4,Yes,Yes,80,80",
            "1,8,1,2,1,75,4,Maybe,Yes,80,80",
            "1,8,-1,2,1,75,4,Yes,Yes,80,80"
        ]
        for row in invalid_rows:
            with self.subTest(row=row):
                response = self.client.post(
                    "/predict/file",
                    files={
                        "file": (
                            "invalid.csv",
                            (
                                "StudentID," + ",".join(FEATURE_COLUMNS) + "\n"
                                + row + "\n"
                            ).encode(),
                            "text/csv"
                        )
                    }
                )

                self.assertEqual(response.status_code, 400)
                self.assertIn("row", response.json()["detail"])

    def test_bulk_prediction_does_not_overwrite_original_result_columns(self):
        csv_data = (
            "StudentID," + ",".join(FEATURE_COLUMNS)
            + ",Prediction\n1,8,1,2,1,75,4,Yes,Yes,80,80,original\n"
        )
        response = self.client.post(
            "/predict/file",
            files={"file": ("students.csv", csv_data.encode(), "text/csv")}
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("reserved", response.json()["detail"]["message"])


if __name__ == "__main__":
    unittest.main()

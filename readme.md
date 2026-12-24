# PlaceWise – Placement Prediction System 🎓

**PlaceWise** is a machine learning-powered web application that predicts whether a student is likely to get placed based on their academic performance, skills, internships, projects, and placement preparation.

The application provides two ways to generate predictions:
- **Individual Prediction:** Predict placement probability for a single student.
- **Bulk Prediction:** Upload a CSV file containing multiple students and download their placement predictions.

Built as a mini-project to explore machine learning, REST API development, and full-stack integration.

---

## ✨ Features

- **Individual Placement Prediction** – Enter student details and get an instant prediction.
- **Placement Probability** – View the estimated probability of getting placed.
- **Bulk CSV Prediction** – Upload student records and generate predictions in bulk.
- **CSV Export** – Download the processed CSV with prediction results.
- **REST API Integration** – Connects the React frontend with a FastAPI backend.
- **ML Pipeline** – Uses a trained Scikit-learn pipeline for preprocessing and prediction.
- **Responsive UI** – Designed to work across desktop and mobile devices.

## 🛠️ Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Model Serialization | Joblib |
| Data Validation | Pydantic |
| API Testing | FastAPI Swagger UI |

## 🧠 Machine Learning

PlaceWise uses student-related features to predict the target variable `PlacementStatus`.

**Input features:**

| Feature | Description |
|---|---|
| CGPA | Student's CGPA |
| Internships | Number of internships |
| Projects | Number of projects |
| Workshops/Certifications | Number of workshops or certifications |
| AptitudeTestScore | Aptitude test score |
| SoftSkillsRating | Soft skills rating |
| ExtracurricularActivities | Participation in extracurricular activities |
| PlacementTraining | Whether placement training was completed |
| SSC_Marks | Secondary school marks |
| HSC_Marks | Higher secondary school marks |

**Target variable:**
- `Placed`
- `NotPlaced`

The trained Scikit-learn pipeline handles preprocessing and prediction.

> The displayed placement probability is a model-generated estimate, not a guarantee of actual placement.

## 📁 Project Structure

```text
PlaceWise/
│
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── server/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── predict.py
│   │   └── schemas.py
│   │
│   ├── dataset/
│   │   └── placementdata.csv
│   │
│   ├── models/
│   │   └── placement_pipeline.joblib
│   │
│   ├── training/
│   │   ├── notebooks/
│   │   └── src/
│   │       └── train.py
│   │
│   ├── requirements.txt
│   └── .env.example
│
└── README.md
```

*Folder names may be adjusted to match the actual repository.*

## ⚙️ Getting Started

Follow these instructions to run PlaceWise locally.

### 1. Clone the repository

```bash
git clone https://github.com/novakit7/PlaceWise

cd PlaceWise
```

### 2. Backend Setup

Navigate to the server directory:

```bash
cd server
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Make sure the trained model exists at:

```text
server/models/placement_pipeline.joblib
```

Start the FastAPI server:

```bash
uvicorn app.main:app --reload
```

Backend will be available at:

```text
http://127.0.0.1:8000
```

**API documentation:**

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check API status |
| GET | `/info` | Retrieve project/model information |
| POST | `/predict` | Predict placement for one student |
| POST | `/predict/file` | Predict placement for multiple students using CSV |

### Individual Prediction

**Endpoint:**

```http
POST /predict
```

Example request:

```json
{
  "CGPA": 8.5,
  "Internships": 2,
  "Projects": 3,
  "workshops_certifications": 2,
  "AptitudeTestScore": 80,
  "SoftSkillsRating": 4.0,
  "ExtracurricularActivities": "Yes",
  "PlacementTraining": "Yes",
  "SSC_Marks": 85,
  "HSC_Marks": 82
}
```

Example response:

```json
{
  "prediction": "Placed",
  "placement_probability": 0.875
}
```

*Example response values are illustrative.*

### Bulk Prediction

**Endpoint:**

```http
POST /predict/file
```

- Upload a CSV file using the multipart form field `file`.
- The CSV must contain all 10 required model input columns.
- `StudentID` and additional unrelated columns can be preserved in the output.
- The API returns a downloadable CSV containing the original records and prediction results.

## 📊 Example CSV Format

| StudentID | CGPA | Internships | Projects | Workshops/Certifications |
|---|---:|---:|---:|---:|
| 1001 | 8.5 | 2 | 3 | 2 |
| 1002 | 6.2 | 0 | 1 | 0 |

The complete CSV must also include:

- `AptitudeTestScore`
- `SoftSkillsRating`
- `ExtracurricularActivities`
- `PlacementTraining`
- `SSC_Marks`
- `HSC_Marks`

The output CSV adds:

- `Prediction`
- `PlacementProbability`

## 🧪 Testing

Backend API testing can be performed using FastAPI Swagger documentation:

```text
http://127.0.0.1:8000/docs
```

Test the following:
- API health check.
- Individual student prediction.
- Invalid input validation.
- Bulk CSV upload.
- Missing CSV columns.
- Downloaded prediction CSV.

Frontend build:

```bash
npm run build
```

## 🤖 AI-Assisted Development

AI coding tools were used as development assistants during the project.

- **GitHub Copilot** – Assisted with code suggestions, implementation, debugging, and code review.

The project implementation, integration, testing, and final decisions remain part of the development process.

## 🎯 Project Objective

The objective of PlaceWise is to explore how machine learning can be integrated into a real-world web application.

Through this project, the focus is on:
- Building and using a machine learning pipeline.
- Developing REST APIs with FastAPI.
- Connecting a React frontend to a Python backend.
- Performing individual and batch predictions.
- Understanding end-to-end ML application development.

## 🔮 Future Improvements

Potential improvements for future versions:
- Model performance evaluation and comparison.
- More detailed prediction explanations.
- Improved dataset quality and model generalization.
- Additional student performance insights.

## ⚠️ Disclaimer

PlaceWise is an educational project. Its predictions are based on patterns learned from the training dataset and should not be treated as definitive placement outcomes or used as the sole basis for career decisions.

---

**Developed as a Machine Learning + Full-Stack Development Project.**
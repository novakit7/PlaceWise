# PlaceWise client

The frontend uses React, Vite, Tailwind CSS, and Axios. API requests are
centralized in `src/services/api.js`.

## Run locally

From the `client` directory:

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

The example environment file sets `VITE_API_BASE_URL` to
`http://127.0.0.1:8000`. During local development, Vite proxies requests through
`/api` to this backend URL, avoiding browser cross-origin restrictions without
changing the backend. For a deployed frontend, configure the backend for CORS
or serve the frontend and backend behind the same origin.

The frontend uses:

- `GET /` to show backend connection status.
- `GET /info` to show backend information when available. The current backend
  returns 404 for this route, which is shown as an unavailable state.
- `POST /predict` for an individual student.
- `POST /predict/file` for a CSV upload using the multipart field `file`.

The individual form sends `CGPA`, `Internships`, `Projects`,
`workshops_certifications`, `AptitudeTestScore`, `SoftSkillsRating`,
`ExtracurricularActivities`, `PlacementTraining`, `SSC_Marks`, and `HSC_Marks`.
Bulk CSV files require the model feature headers shown in the upload section.

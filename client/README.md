# PlaceWise client

The frontend is a small React and Vite application styled with Tailwind CSS.
Axios requests are centralized in `src/services/api.js`; the API base URL is
read from `VITE_API_BASE_URL`.

## Run locally

From the `client` directory:

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env` to configure the backend URL. The client uses
these endpoints:

- `GET /` for the backend home response.
- `GET /info` for API information.
- `POST /predict` for a single-student JSON request.
- `POST /predict/file` for CSV prediction with the multipart field `file`.

The backend source currently available in this repository does not document
the student feature names or prediction response schema. The form therefore
lets the user provide feature keys instead of assuming model fields, and
displays prediction responses without interpreting their structure.

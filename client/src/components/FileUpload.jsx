import { useState } from 'react'

function FileUpload({
  isLoading,
  error,
  successMessage,
  onFileChange,
  onPredict,
}) {
  const [file, setFile] = useState(null)
  const [validationError, setValidationError] = useState('')

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0] || null
    setValidationError('')
    onFileChange()

    if (selectedFile && !selectedFile.name.toLowerCase().endsWith('.csv')) {
      setFile(null)
      setValidationError('Choose a file with the .csv extension.')
      event.target.value = ''
      return
    }

    setFile(selectedFile)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setValidationError('')

    if (!file) {
      setValidationError('Choose a CSV file to continue.')
      return
    }

    onPredict(file)
  }

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      aria-labelledby="file-upload-title"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-blue-700">
            BULK
          </p>
          <h2 id="file-upload-title" className="text-lg font-semibold text-slate-900">
            Bulk prediction
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Upload a CSV file to predict multiple student records.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          CSV upload
        </span>
      </div>

      <form onSubmit={handleSubmit}>
        <label
          className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-blue-300 bg-blue-50/50 px-5 text-center hover:bg-blue-50 focus-within:ring-2 focus-within:ring-blue-200"
          htmlFor="student-csv"
        >
          <input
            className="sr-only"
            id="student-csv"
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            disabled={isLoading}
          />
          <span className="mb-3 grid size-11 place-items-center rounded-xl bg-blue-100 text-xl text-blue-700">
            ↑
          </span>
          <strong className="max-w-full break-all text-sm font-semibold text-slate-800">
            {file?.name || 'Choose a CSV file'}
          </strong>
          <span className="mt-1 text-xs text-slate-500">
            {file ? 'Ready to upload' : 'Browse files · CSV format'}
          </span>
        </label>

        <details className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-slate-700">
            Required CSV columns
          </summary>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            Include these headers exactly:{' '}
            <code className="break-words">
              CGPA, Internships, Projects, Workshops/Certifications,
              AptitudeTestScore, SoftSkillsRating,
              ExtracurricularActivities, PlacementTraining, SSC_Marks,
              HSC_Marks
            </code>
            . StudentID and other extra columns are retained in the download.
          </p>
        </details>

        {(validationError || error) && (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {validationError || error}
          </p>
        )}
        {successMessage && (
          <p className="mt-4 text-sm text-green-700" role="status">
            {successMessage}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-slate-500">
            Your original columns are included with each prediction.
          </p>
          <button
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? 'Processing file…' : 'Upload & predict'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default FileUpload

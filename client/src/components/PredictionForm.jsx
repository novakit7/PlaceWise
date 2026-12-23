import { useState } from 'react'

function PredictionForm({ isLoading, error, onPredict }) {
  const [features, setFeatures] = useState([
    { id: 1, name: '', value: '' },
  ])
  const [nextId, setNextId] = useState(2)
  const [validationError, setValidationError] = useState('')

  function updateFeature(id, property, value) {
    setFeatures((currentFeatures) =>
      currentFeatures.map((feature) =>
        feature.id === id ? { ...feature, [property]: value } : feature,
      ),
    )
  }

  function addFeature() {
    setFeatures((currentFeatures) => [
      ...currentFeatures,
      { id: nextId, name: '', value: '' },
    ])
    setNextId((id) => id + 1)
  }

  function removeFeature(id) {
    setFeatures((currentFeatures) =>
      currentFeatures.filter((feature) => feature.id !== id),
    )
  }

  function handleSubmit(event) {
    event.preventDefault()
    setValidationError('')

    if (features.some((feature) => !feature.name.trim() || !feature.value.trim())) {
      setValidationError('Enter a feature name and value for every row.')
      return
    }

    const featureNames = features.map((feature) => feature.name.trim())
    if (new Set(featureNames).size !== featureNames.length) {
      setValidationError('Feature names must be unique.')
      return
    }

    const studentData = Object.fromEntries(
      features.map((feature) => [
        feature.name.trim(),
        feature.value.trim(),
      ]),
    )
    onPredict(studentData)
  }

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      aria-labelledby="student-form-title"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 id="student-form-title" className="text-lg font-semibold text-slate-900">
            Student details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter the feature names expected by your model.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          JSON request
        </span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-2 grid grid-cols-[1fr_1fr_2rem] gap-3 text-xs font-medium text-slate-600">
          <span>Feature name</span>
          <span>Value</span>
          <span className="sr-only">Remove feature</span>
        </div>

        <div className="space-y-3">
          {features.map((feature, index) => (
            <div
              className="grid grid-cols-[1fr_1fr_2rem] items-center gap-3"
              key={feature.id}
            >
              <label className="sr-only" htmlFor={`feature-name-${feature.id}`}>
                Feature name {index + 1}
              </label>
              <input
                id={`feature-name-${feature.id}`}
                className="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={feature.name}
                onChange={(event) =>
                  updateFeature(feature.id, 'name', event.target.value)
                }
                placeholder="Model feature name"
                autoComplete="off"
                disabled={isLoading}
              />
              <label className="sr-only" htmlFor={`feature-value-${feature.id}`}>
                Feature value {index + 1}
              </label>
              <input
                id={`feature-value-${feature.id}`}
                className="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={feature.value}
                onChange={(event) =>
                  updateFeature(feature.id, 'value', event.target.value)
                }
                placeholder="Enter a value"
                autoComplete="off"
                disabled={isLoading}
              />
              <button
                className="grid size-8 place-items-center rounded-md text-xl text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                type="button"
                aria-label={`Remove feature ${index + 1}`}
                onClick={() => removeFeature(feature.id)}
                disabled={features.length === 1 || isLoading}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <button
          className="mt-4 text-sm font-medium text-blue-700 hover:text-blue-800 disabled:opacity-50"
          type="button"
          onClick={addFeature}
          disabled={isLoading}
        >
          + Add another feature
        </button>

        {(validationError || error) && (
          <p className="mt-4 text-sm text-red-700" role="alert">
            {validationError || error}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-slate-500">
            Names are sent as JSON keys; entered values are sent as text.
          </p>
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? 'Predicting…' : 'Get prediction'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default PredictionForm

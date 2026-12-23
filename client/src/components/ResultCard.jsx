function formatResult(result) {
  if (typeof result === 'string') return result
  if (result === undefined) return 'No response body was returned.'

  return JSON.stringify(result, null, 2)
}

function ResultCard({ title, result }) {
  return (
    <section
      className="mt-5 rounded-xl border border-green-200 bg-green-50 p-5"
      aria-live="polite"
    >
      <h3 className="text-sm font-semibold text-green-900">{title}</h3>
      <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-white p-4 text-xs leading-5 text-slate-700">
        {formatResult(result)}
      </pre>
    </section>
  )
}

export default ResultCard

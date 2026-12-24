function formatResult(result) {
    if (typeof result === 'string') return result;
    if (result === undefined) return 'No response body was returned.';

    return JSON.stringify(result, null, 2);
}

function isPredictionResult(result) {
    return (
        result !== null &&
        typeof result === 'object' &&
        typeof result.prediction === 'string' &&
        typeof result.placement_probability === 'number' &&
        Number.isFinite(result.placement_probability) &&
        result.placement_probability >= 0 &&
        result.placement_probability <= 1
    );
}

function ResultCard({ title, result }) {
    if (isPredictionResult(result)) {
        const isPlaced = result.prediction === 'Placed';
        const probability = result.placement_probability * 100;
        const probabilityText = probability.toFixed(2);

        return (
            <section
                className={`mt-5 rounded-xl border p-5 ${
                    isPlaced
                        ? 'border-emerald-200 bg-emerald-50'
                        : 'border-amber-200 bg-amber-50'
                }`}
                aria-live="polite"
                aria-label={title}
            >
                <p className="text-sm font-semibold text-slate-600">{title}</p>
                <h3
                    className={`mt-2 text-2xl font-bold ${
                        isPlaced ? 'text-emerald-800' : 'text-amber-800'
                    }`}
                >
                    {isPlaced ? 'Placed' : 'Not placed'}
                </h3>
                <div className="mt-5 flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-slate-700">
                        Placement probability
                    </span>
                    <strong className="text-lg tabular-nums text-slate-900">
                        {probabilityText}%
                    </strong>
                </div>
                <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-white"
                    role="meter"
                    aria-label="Placement probability"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Number(probabilityText)}
                    aria-valuetext={`${probabilityText}%`}
                >
                    <div
                        className={`h-full rounded-full ${
                            isPlaced ? 'bg-emerald-600' : 'bg-amber-500'
                        }`}
                        style={{ width: `${probabilityText}%` }}
                    />
                </div>
            </section>
        );
    }

    return (
        <section
            className="mt-5 rounded-xl border border-slate-200 bg-white p-5"
            aria-live="polite"
        >
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-4 text-xs leading-5 text-slate-700">
                {formatResult(result)}
            </pre>
        </section>
    );
}

export default ResultCard;

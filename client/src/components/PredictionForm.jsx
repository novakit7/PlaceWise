import { useState } from 'react';

const FIELDS = [
    {
        name: 'CGPA',
        label: 'CGPA',
        type: 'number',
        min: 0,
        max: 10,
        step: 'any',
        placeholder: 'e.g. 8.2',
    },
    {
        name: 'Internships',
        label: 'Internships',
        type: 'number',
        min: 0,
        step: 1,
        placeholder: 'e.g. 1',
    },
    {
        name: 'Projects',
        label: 'Projects',
        type: 'number',
        min: 0,
        step: 1,
        placeholder: 'e.g. 2',
    },
    {
        name: 'workshops_certifications',
        label: 'Workshops / certifications',
        type: 'number',
        min: 0,
        step: 1,
        placeholder: 'e.g. 1',
    },
    {
        name: 'AptitudeTestScore',
        label: 'Aptitude test score',
        type: 'number',
        min: 0,
        max: 100,
        step: 1,
        placeholder: '0–100',
    },
    {
        name: 'SoftSkillsRating',
        label: 'Soft skills rating',
        type: 'number',
        min: 0,
        max: 5,
        step: 'any',
        placeholder: '0–5',
    },
    {
        name: 'ExtracurricularActivities',
        label: 'Extracurricular activities',
        type: 'select',
    },
    {
        name: 'PlacementTraining',
        label: 'Placement training',
        type: 'select',
    },
    {
        name: 'SSC_Marks',
        label: 'SSC marks',
        type: 'number',
        min: 0,
        max: 100,
        step: 1,
        placeholder: '0–100',
    },
    {
        name: 'HSC_Marks',
        label: 'HSC marks',
        type: 'number',
        min: 0,
        max: 100,
        step: 1,
        placeholder: '0–100',
    },
];

const INITIAL_VALUES = Object.fromEntries(
    FIELDS.map(({ name }) => [name, '']),
);

function PredictionForm({ isLoading, error, onPredict }) {
    const [values, setValues] = useState(INITIAL_VALUES);

    function updateValue(name, value) {
        setValues((currentValues) => ({
            ...currentValues,
            [name]: value,
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        const studentData = Object.fromEntries(
            FIELDS.map((field) => [
                field.name,
                field.type === 'number'
                    ? Number(values[field.name])
                    : values[field.name],
            ]),
        );

        onPredict(studentData);
    }

    return (
        <section
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            aria-labelledby="student-form-title"
        >
            <div className="mb-6">
                <p className="text-xs font-bold tracking-[0.14em] text-blue-700">
                    INDIVIDUAL
                </p>
                <h2
                    id="student-form-title"
                    className="mt-1 text-lg font-semibold text-slate-900"
                >
                    Student details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Complete all fields to get an individual prediction.
                </p>
            </div>

            <form onSubmit={handleSubmit} aria-busy={isLoading}>
                <fieldset disabled={isLoading}>
                    <legend className="sr-only">Student information</legend>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {FIELDS.map((field) => (
                            <div key={field.name}>
                                <label
                                    className="mb-1.5 block text-sm font-medium text-slate-700"
                                    htmlFor={`student-${field.name}`}
                                >
                                    {field.label}
                                    <span
                                        className="ml-1 text-red-600"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </label>
                                {field.type === 'select' ? (
                                    <select
                                        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        id={`student-${field.name}`}
                                        name={field.name}
                                        value={values[field.name]}
                                        onChange={(event) =>
                                            updateValue(
                                                field.name,
                                                event.target.value,
                                            )
                                        }
                                        required
                                    >
                                        <option value="">Select an option</option>
                                        <option value="Yes">Yes</option>
                                        <option value="No">No</option>
                                    </select>
                                ) : (
                                    <input
                                        className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        id={`student-${field.name}`}
                                        name={field.name}
                                        type="number"
                                        min={field.min}
                                        max={field.max}
                                        step={field.step}
                                        placeholder={field.placeholder}
                                        value={values[field.name]}
                                        onChange={(event) =>
                                            updateValue(
                                                field.name,
                                                event.target.value,
                                            )
                                        }
                                        required
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </fieldset>

                {error && (
                    <p className="mt-4 text-sm text-red-700" role="alert">
                        {error}
                    </p>
                )}

                <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-5 text-slate-500">
                        Required fields · scores are limited to their usual
                        scales.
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
    );
}

export default PredictionForm;

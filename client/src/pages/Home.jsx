import { useEffect, useState } from 'react';
import FileUpload from '../components/FileUpload.jsx';
import Navbar from '../components/Navbar.jsx';
import PredictionForm from '../components/PredictionForm.jsx';
import ResultCard from '../components/ResultCard.jsx';
import {
    fetchApiInfo,
    fetchHome,
    getApiErrorMessage,
    predictFile,
    predictStudent,
} from '../services/api.js';

function getInitialRequestState() {
    return { status: 'loading', data: null, error: '' };
}

function getDownloadFilename(contentDisposition) {
    const filename = contentDisposition?.match(/filename="?([^";]+)"?/i)?.[1];
    const safeFilename = filename?.trim().split(/[\\/]/).pop();

    return safeFilename || 'placewise-predictions.csv';
}

function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ApiResponse({ title, state }) {
    if (state.status === 'loading') {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
                Loading {title.toLowerCase()}…
            </div>
        );
    }

    if (state.status === 'error') {
        return (
            <div
                className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800"
                role="alert"
            >
                <h3 className="font-semibold">{title} unavailable</h3>
                <p className="mt-1 break-words">{state.error}</p>
            </div>
        );
    }

    return <ResultCard title={title} result={state.data} />;
}

function Home() {
    const [homeState, setHomeState] = useState(getInitialRequestState);
    const [infoState, setInfoState] = useState(getInitialRequestState);
    const [singleLoading, setSingleLoading] = useState(false);
    const [singleError, setSingleError] = useState('');
    const [singleResult, setSingleResult] = useState(null);
    const [fileLoading, setFileLoading] = useState(false);
    const [fileError, setFileError] = useState('');
    const [fileResult, setFileResult] = useState(null);
    const [fileSuccessMessage, setFileSuccessMessage] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function loadApiInformation() {
            const [homeResponse, infoResponse] = await Promise.allSettled([
                fetchHome(controller.signal),
                fetchApiInfo(controller.signal),
            ]);

            if (controller.signal.aborted) return;

            if (homeResponse.status === 'fulfilled') {
                setHomeState({
                    status: 'success',
                    data: homeResponse.value.data,
                    error: '',
                });
            } else {
                setHomeState({
                    status: 'error',
                    data: null,
                    error: await getApiErrorMessage(homeResponse.reason),
                });
            }

            if (infoResponse.status === 'fulfilled') {
                setInfoState({
                    status: 'success',
                    data: infoResponse.value.data,
                    error: '',
                });
            } else {
                setInfoState({
                    status: 'error',
                    data: null,
                    error: await getApiErrorMessage(infoResponse.reason),
                });
            }
        }

        loadApiInformation();
        return () => controller.abort();
    }, []);

    async function handleSinglePrediction(studentData) {
        setSingleLoading(true);
        setSingleError('');
        setSingleResult(null);

        try {
            const response = await predictStudent(studentData);
            setSingleResult({ data: response.data });
        } catch (error) {
            setSingleError(await getApiErrorMessage(error));
        } finally {
            setSingleLoading(false);
        }
    }

    async function handleFilePrediction(file) {
        setFileLoading(true);
        setFileError('');
        setFileResult(null);
        setFileSuccessMessage('');

        try {
            const response = await predictFile(file);
            const contentType = response.headers['content-type'] || '';
            const contentDisposition =
                response.headers['content-disposition'] || '';
            const filename = getDownloadFilename(contentDisposition);
            const isCsv =
                contentType.includes('csv') ||
                filename.toLowerCase().endsWith('.csv');

            if (isCsv || contentType.includes('application/octet-stream')) {
                downloadBlob(response.data, filename);
                setFileSuccessMessage(
                    `Prediction complete. Downloaded ${filename}.`,
                );
            } else if (contentType.includes('application/json')) {
                const responseText = await response.data.text();
                setFileResult({ data: JSON.parse(responseText) });
            } else {
                setFileResult({ data: await response.data.text() });
            }
        } catch (error) {
            setFileError(await getApiErrorMessage(error));
        } finally {
            setFileLoading(false);
        }
    }

    function clearFileFeedback() {
        setFileError('');
        setFileResult(null);
        setFileSuccessMessage('');
    }

    return (
        <div id="home" className="min-h-screen bg-slate-50 text-slate-900">
            <Navbar />

            <main className="mx-auto max-w-6xl px-5 pb-12 sm:px-8">
                <section className="mt-7 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white px-6 py-10 sm:mt-10 sm:px-10 sm:py-14">
                    <p className="text-xs font-bold tracking-[0.16em] text-blue-700">
                        PLACEMENT PREDICTION SYSTEM
                    </p>
                    <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                        Make your next move with confidence.
                    </h1>
                    <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                        PlaceWise helps you request a placement prediction for
                        one student or a complete CSV dataset.
                    </p>
                    <div className="mt-6 flex items-center gap-2 text-sm font-medium">
                        <span
                            className={`size-2.5 rounded-full ${
                                homeState.status === 'success'
                                    ? 'bg-green-500'
                                    : homeState.status === 'loading'
                                      ? 'bg-amber-400'
                                      : 'bg-red-500'
                            }`}
                            aria-hidden="true"
                        />
                        <span>
                            Backend API:{' '}
                            {homeState.status === 'loading'
                                ? 'Connecting…'
                                : homeState.status === 'success'
                                  ? 'Connected'
                                  : 'Unavailable'}
                        </span>
                    </div>
                </section>

                <section id="api-info" className="mt-10 scroll-mt-6">
                    <div className="mb-4">
                        <p className="text-xs font-bold tracking-[0.14em] text-blue-700">
                            BACKEND
                        </p>
                        <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                            API information
                        </h2>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        <ApiResponse title="Home endpoint" state={homeState} />
                        <ApiResponse
                            title="API information endpoint"
                            state={infoState}
                        />
                    </div>
                </section>

                <section id="prediction" className="mt-10 scroll-mt-6">
                    <div className="mb-4">
                        <p className="text-xs font-bold tracking-[0.14em] text-blue-700">
                            PREDICTIONS
                        </p>
                        <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                            Choose a prediction method
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Enter each student's academic and readiness
                            details.
                        </p>
                    </div>

                    <div className="grid items-start gap-5 lg:grid-cols-2">
                        <div
                            id="single-prediction"
                            className="scroll-mt-6"
                        >
                            <PredictionForm
                                isLoading={singleLoading}
                                error={singleError}
                                onPredict={handleSinglePrediction}
                            />
                            {singleResult && (
                                <ResultCard
                                    title="Prediction response"
                                    result={singleResult.data}
                                />
                            )}
                        </div>

                        <div
                            id="bulk-prediction"
                            className="scroll-mt-6"
                        >
                            <FileUpload
                                isLoading={fileLoading}
                                error={fileError}
                                successMessage={fileSuccessMessage}
                                onFileChange={clearFileFeedback}
                                onPredict={handleFilePrediction}
                            />
                            {fileResult && (
                                <ResultCard
                                    title="File prediction response"
                                    result={fileResult.data}
                                />
                            )}
                        </div>
                    </div>
                </section>

                <footer className="mt-12 border-t border-slate-200 pt-5 text-xs text-slate-500">
                    PlaceWise · Placement Prediction System
                </footer>
            </main>
        </div>
    );
}

export default Home;

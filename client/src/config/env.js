const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

const backendBaseUrl = (
    configuredApiBaseUrl || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

export const API_BASE_URL = import.meta.env.DEV ? '/api' : backendBaseUrl;

import axios from 'axios'
import { API_BASE_URL } from '../config/env.js'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
})

export function fetchHome(signal) {
  return apiClient.get('/', { signal })
}

export function fetchApiInfo(signal) {
  return apiClient.get('/info', { signal })
}

export function predictStudent(studentData) {
  return apiClient.post('/predict', studentData)
}

export function predictFile(file) {
  const formData = new FormData()
  formData.append('file', file)

  return apiClient.post('/predict/file', formData, {
    responseType: 'blob',
  })
}

export async function getApiErrorMessage(error) {
  if (!error?.response && error?.request) {
    return 'Could not reach the backend API. Check that it is running and that VITE_API_BASE_URL is correct.'
  }

  let responseData = error.response?.data

  if (responseData instanceof Blob) {
    responseData = await responseData.text()
  }

  if (typeof responseData === 'string') {
    try {
      responseData = JSON.parse(responseData)
    } catch {
      if (error.response?.status >= 500) {
        return `The backend returned a server error (${error.response.status}). Please try again.`
      }
      return responseData || error.message || 'Request failed.'
    }
  }

  const detail = responseData?.detail ?? responseData?.message
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = Array.isArray(item.loc)
          ? item.loc.slice(1).join('.')
          : ''
        return field ? `${field}: ${item.msg}` : item.msg
      })
      .filter(Boolean)
      .join('; ')
  }
  if (detail != null) return JSON.stringify(detail)

  return error.message || 'Request failed.'
}

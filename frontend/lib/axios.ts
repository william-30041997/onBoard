/**
 * Axios Client
 * 
 * Cliente HTTP para comunicação com o backend usando Axios
 */

import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para garantir serialização correta de null
apiClient.interceptors.request.use((config) => {
  if (config.data && typeof config.data === 'object') {
    // Garantir que null seja serializado corretamente (não como string "null")
    config.data = JSON.parse(JSON.stringify(config.data))
  }
  return config
})

export default apiClient

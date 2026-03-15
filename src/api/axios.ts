import axios, { AxiosRequestConfig } from 'axios'
import configManager from '../config/config'

// Configure axios to connect directly to GHL API
const apiClient = axios.create({
  baseURL: 'https://services.leadconnectorhq.com', // GHL API base URL
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add a request interceptor to attach the bearer token dynamically
apiClient.interceptors.request.use(
  async (config: AxiosRequestConfig) => {
    try {
      // Get the access token from config manager
      const token = await configManager.getAccessToken()

      if (token) {
        // Ensure headers object exists
        if (!config.headers) {
          config.headers = {}
        }
        // Attach the bearer token to the Authorization header
        config.headers.Authorization = `Bearer ${token}`
      }

      // Log the request for debugging
      console.log(`GHL API Request: ${config.method?.toUpperCase()} ${config.url}`, {
        ...config,
        headers: {
          ...config.headers,
          Authorization: config.headers?.Authorization ? '[REDACTED]' : undefined,
        },
      })

      return config
    } catch (error) {
      console.error('Failed to get access token for API request:', error)
      // Continue with the request without token - let the API handle the auth error
      return config
    }
  },
  (error: unknown) => {
    console.error('API Request Error:', error)
    return Promise.reject(error)
  }
)

// Add a response interceptor to log responses and handle token refresh if needed
apiClient.interceptors.response.use(
  response => {
    console.log('GHL API Response:', {
      status: response.status,
      url: response.config.url,
      data: response.data,
    })
    return response
  },
  (error: unknown) => {
    console.error('GHL API Response Error:', error)

    // If we get a 401, clear the cached token so it will be refetched on next request
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { status?: number } }
      if (axiosError.response?.status === 401) {
        console.log('Received 401, clearing cached token')
        configManager.clearToken()
      }
    }

    return Promise.reject(error)
  }
)

export default apiClient

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''
const AUTH_API_URL = process.env.NEXT_PUBLIC_AUTH_API_URL || ''
const RUNMID_API_URL = process.env.NEXT_PUBLIC_RUNMID_API_URL || ''
const CHAT_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL || ''
const BACKOFFICE_API_URL = process.env.NEXT_PUBLIC_BACKOFFICE_API_URL || ''

// Token storage keys
const ACCESS_TOKEN_KEY = 'runmind_access_token'
const REFRESH_TOKEN_KEY = 'runmind_refresh_token'
const USERNAME_KEY = 'runmind_username'

// Token management
export const tokenStorage = {
  getAccessToken: () => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(ACCESS_TOKEN_KEY)
  },
  getRefreshToken: () => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(REFRESH_TOKEN_KEY)
  },
  getUsername: () => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(USERNAME_KEY)
  },
  setTokens: (accessToken: string, refreshToken: string, username?: string) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    if (username) {
      localStorage.setItem(USERNAME_KEY, username)
    }
  },
  clearTokens: () => {
    if (typeof window === 'undefined') return
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    localStorage.removeItem(USERNAME_KEY)
  },
}

// API client for the runmind backend
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// API client for cara-cracha auth service
export const authApiClient = axios.create({
  baseURL: AUTH_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for token refresh
let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (error: AxiosError) => void
}> = []

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else if (token) {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Wait for the refresh to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`
              resolve(apiClient(originalRequest))
            },
            reject,
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = tokenStorage.getRefreshToken()
      if (!refreshToken) {
        tokenStorage.clearTokens()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
        return Promise.reject(error)
      }

      try {
        const response = await authApiClient.post('/api/auth/refresh', {
          refreshToken: refreshToken,
        })

        const { accessToken, refreshToken: newRefreshToken } = response.data
        tokenStorage.setTokens(accessToken, newRefreshToken)

        processQueue(null, accessToken)

        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return apiClient(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError as AxiosError)
        tokenStorage.clearTokens()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// API client for runmid backend (Strava, activities, etc)
export const runmidApiClient = axios.create({
  baseURL: RUNMID_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for runmid API
runmidApiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for runmid API — refresh token on 401
runmidApiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    // REAUTH_REQUIRED (DELETE /api/v1/whatsapp/device's fresh-login gate) is
    // NOT an expired/invalid session -- it's a deliberate 401 asking the
    // caller to complete a fresh OAuth login before retrying. Auto-refreshing
    // here would be wrong even if it worked: a refreshed token never carries
    // the login_at claim the gate checks for, so the retry would just 401
    // again. Worse, in production `/api/auth/refresh` 404s (routing gap),
    // which this interceptor treated as "session invalid" and force-logged
    // the user out before useWhatsAppDevice's reauth-and-retry flow ever ran.
    // Skip straight to rejection so the caller's own error handling (which
    // already expects REAUTH_REQUIRED) runs instead.
    const responseCode = (error.response?.data as { code?: unknown } | undefined)?.code
    if (responseCode === 'REAUTH_REQUIRED') {
      return Promise.reject(error)
    }

    // WAITLIST_REQUIRED: the account exists but is not admitted yet (the
    // "primeiro pelotão" gate). Send the runner to the claim screen once;
    // the caller still gets the rejection.
    if (error.response?.status === 403 && responseCode === 'WAITLIST_REQUIRED') {
      if (typeof window !== 'undefined' && window.location.pathname !== '/primeiro-pelotao') {
        window.location.href = '/primeiro-pelotao'
      }
      return Promise.reject(error)
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`
              resolve(runmidApiClient(originalRequest))
            },
            reject,
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = tokenStorage.getRefreshToken()
      if (!refreshToken) {
        tokenStorage.clearTokens()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
        return Promise.reject(error)
      }

      try {
        const response = await authApiClient.post('/api/auth/refresh', {
          refreshToken: refreshToken,
        })

        const { accessToken, refreshToken: newRefreshToken } = response.data
        tokenStorage.setTokens(accessToken, newRefreshToken)

        processQueue(null, accessToken)

        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return runmidApiClient(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError as AxiosError)
        tokenStorage.clearTokens()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// API client for chat service
export const chatApiClient = axios.create({
  baseURL: CHAT_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for chat API
chatApiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for chat API — no auth redirect
// Auth state is managed by useAuth hook
chatApiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(error)
)

// API client for backoffice (mana analytics, configs)
export const backofficeApiClient = axios.create({
  baseURL: BACKOFFICE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for backoffice API
backofficeApiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for backoffice API — no auth redirect
backofficeApiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(error)
)

// Portal (admin) token storage — deliberately separate keys from
// tokenStorage above. Portal accounts (internal/portal in runmid-api) are a
// completely different identity space from the Google/Strava consumer
// login (runmind_access_token) and must never collide if the same browser
// is used for both.
const PORTAL_ACCESS_TOKEN_KEY = 'runmind_portal_access_token'

export const portalTokenStorage = {
  getAccessToken: () => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(PORTAL_ACCESS_TOKEN_KEY)
  },
  setAccessToken: (accessToken: string) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(PORTAL_ACCESS_TOKEN_KEY, accessToken)
  },
  clearAccessToken: () => {
    if (typeof window === 'undefined') return
    localStorage.removeItem(PORTAL_ACCESS_TOKEN_KEY)
  },
}

// API client for the RunMind portal (admin). No refresh flow -- the portal
// token is long-lived (7 days, minted by POST /api/v1/portal/auth/login)
// and this is an internal tool used occasionally by 1-2 operators; a 401
// just clears the token and sends them back to /portal/login.
export const portalApiClient = axios.create({
  baseURL: RUNMID_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

portalApiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = portalTokenStorage.getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

portalApiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      portalTokenStorage.clearAccessToken()
      if (typeof window !== 'undefined') {
        window.location.href = '/portal/login'
      }
    }
    return Promise.reject(error)
  }
)

export default apiClient

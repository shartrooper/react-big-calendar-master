interface TokenResponse {
  access_token: string
  refresh_token: string
  fetched_at: string
}

interface Config {
  accessToken: string | null
  isLoading: boolean
  error: string | null
}

class ConfigManager {
  private config: Config = {
    accessToken: null,
    isLoading: false,
    error: null,
  }

  private tokenPromise: Promise<string> | null = null

  /**
   * Fetches the access token from the configured URL or local file
   */
  private async fetchAccessToken(): Promise<string> {
    const tokenUrl = import.meta.env.VITE_TOKEN_URL
    const isDevelopment = import.meta.env.DEV

    // Development mode: try to load from local token.json file first
    if (isDevelopment) {
      try {
        console.log('Development mode: trying to load from local token.json...')
        const response = await fetch('/token.json')

        if (response.ok) {
          const data: TokenResponse = await response.json()
          if (data.access_token) {
            console.log('Successfully loaded token from local token.json')
            return data.access_token
          }
        }
      } catch (error) {
        console.warn('Failed to load local token.json, falling back to VITE_TOKEN_URL:', error)
      }
    }

    // Production mode or fallback: use VITE_TOKEN_URL
    if (!tokenUrl) {
      throw new Error(
        isDevelopment
          ? 'Neither local token.json nor VITE_TOKEN_URL is available. Please create a token.json file in the public directory or set VITE_TOKEN_URL.'
          : 'VITE_TOKEN_URL environment variable is not configured'
      )
    }

    try {
      console.log('Fetching access token from:', tokenUrl)

      const response = await fetch(tokenUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch token: ${response.status} ${response.statusText}`)
      }

      const data: TokenResponse = await response.json()

      if (!data.access_token) {
        throw new Error('No access_token found in response')
      }

      console.log('Successfully fetched access token from URL')
      return data.access_token
    } catch (error) {
      console.error('Error fetching access token:', error)
      throw error
    }
  }

  /**
   * Gets the access token, fetching it if necessary
   * Uses a singleton pattern to ensure only one request is made at a time
   */
  async getAccessToken(): Promise<string> {
    // If we already have a token, return it
    if (this.config.accessToken) {
      return this.config.accessToken
    }

    // If we're already fetching, wait for that request
    if (this.tokenPromise) {
      return this.tokenPromise
    }

    // Start fetching the token
    this.config.isLoading = true
    this.config.error = null

    this.tokenPromise = this.fetchAccessToken()
      .then(token => {
        this.config.accessToken = token
        this.config.isLoading = false
        this.config.error = null
        return token
      })
      .catch(error => {
        this.config.isLoading = false
        this.config.error = error.message
        this.tokenPromise = null // Reset so we can retry
        throw error
      })

    return this.tokenPromise
  }

  /**
   * Gets the current config state
   */
  getConfig(): Config {
    return { ...this.config }
  }

  /**
   * Clears the cached token (useful for forcing a refresh)
   */
  clearToken(): void {
    this.config.accessToken = null
    this.config.error = null
    this.tokenPromise = null
  }

  /**
   * Checks if the token source is configured
   */
  isConfigured(): boolean {
    const isDevelopment = import.meta.env.DEV
    const hasTokenUrl = !!import.meta.env.VITE_TOKEN_URL

    // In development, we're configured if we have either token.json or VITE_TOKEN_URL
    // In production, we need VITE_TOKEN_URL
    return isDevelopment || hasTokenUrl
  }

  /**
   * Gets information about the token source
   */
  getTokenSource(): string {
    const isDevelopment = import.meta.env.DEV
    const tokenUrl = import.meta.env.VITE_TOKEN_URL

    if (isDevelopment) {
      return tokenUrl ? `Development: local token.json or ${tokenUrl}` : 'Development: local token.json only'
    }

    return tokenUrl ? `Production: ${tokenUrl}` : 'Not configured'
  }
}

// Create a singleton instance
const configManager = new ConfigManager()

export default configManager
export type { Config, TokenResponse }

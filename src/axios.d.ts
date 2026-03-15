declare module 'axios' {
  export interface AxiosResponse<T = Record<string, unknown>> {
    data: T
    status: number
    statusText: string
    headers: Record<string, string>
    config: AxiosRequestConfig
  }

  export interface AxiosRequestConfig {
    baseURL?: string
    headers?: Record<string, string>
    params?: Record<string, string>
    method?: string
    url?: string
  }

  export interface AxiosInstance {
    create(config: AxiosRequestConfig): AxiosInstance
    get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>>
    post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>>
    put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>>
    delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>>
    interceptors: {
      request: {
        use(
          onFulfilled: (config: AxiosRequestConfig) => AxiosRequestConfig | Promise<AxiosRequestConfig>,
          onRejected?: (error: unknown) => unknown
        ): void
      }
      response: {
        use(
          onFulfilled: (response: AxiosResponse) => AxiosResponse | Promise<AxiosResponse>,
          onRejected?: (error: unknown) => unknown
        ): void
      }
    }
  }

  const axios: AxiosInstance & {
    create(config: AxiosRequestConfig): AxiosInstance
  }

  export default axios
}

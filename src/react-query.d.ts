declare module '@tanstack/react-query' {
  export interface UseQueryOptions<TData = unknown, TError = unknown> {
    enabled?: boolean
    staleTime?: number
    cacheTime?: number
    refetchOnWindowFocus?: boolean
    retry?: boolean | number
    retryDelay?: (attempt: number) => number
    retryOnMount?: boolean
    keepPreviousData?: boolean
    refetchInterval?: number | false
    refetchIntervalInBackground?: boolean
    refetchOnReconnect?: boolean
    onSuccess?: (data: TData) => void
    onError?: (error: TError) => void
    onSettled?: (data: TData | undefined, error: TError | null) => void
    select?: (data: TData) => TData
    suspense?: boolean
    initialData?: TData | (() => TData)
    initialDataUpdatedAt?: number | (() => number | undefined)
    placeholderData?: TData | (() => TData)
    _defaulted?: boolean
  }

  export interface QueryConfig<TData = unknown, TError = unknown> {
    queryKey: unknown
    queryFn: () => Promise<TData>
    enabled?: boolean
    staleTime?: number
    cacheTime?: number
    retry?: boolean | number
    retryDelay?: (attempt: number) => number
    onSuccess?: (data: TData) => void
    onError?: (error: TError) => void
  }

  export interface UseQueriesResult<TData = unknown, TError = unknown> {
    data: TData | undefined
    error: TError | null
    isError: boolean
    isIdle: boolean
    isLoading: boolean
    isLoadingError: boolean
    isRefetchError: boolean
    isSuccess: boolean
    status: 'idle' | 'loading' | 'success' | 'error'
    refetch: (options?: { throwOnError?: boolean; cancelRefetch?: boolean }) => Promise<unknown>
  }

  export function useQuery<TData = unknown, TError = unknown>(
    queryKey: unknown,
    queryFn: () => Promise<TData>,
    options?: UseQueryOptions<TData, TError>
  ): {
    data: TData | undefined
    error: TError | null
    isError: boolean
    isIdle: boolean
    isLoading: boolean
    isLoadingError: boolean
    isRefetchError: boolean
    isSuccess: boolean
    status: 'idle' | 'loading' | 'success' | 'error'
    refetch: (options?: { throwOnError?: boolean; cancelRefetch?: boolean }) => Promise<unknown>
  }

  export function useQueries<TData = unknown, TError = unknown>(options: {
    queries: QueryConfig<TData, TError>[]
  }): UseQueriesResult<TData, TError>[]

  export function QueryClientProvider(props: { client: QueryClient; children: React.ReactNode }): JSX.Element

  export class QueryClient {
    constructor(config?: {
      defaultOptions?: {
        queries?: UseQueryOptions
      }
    })
  }
}

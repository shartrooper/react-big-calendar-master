/// <reference types="vite/client" />

/**
 * Type declaration for import.meta.env
 */
interface ImportMetaEnv {
  readonly VITE_TOKEN_URL: string
  // Removed VITE_API_BASE_URL since we're hardcoding the GHL API URL
}

/**
 * Type declaration for import.meta
 */
interface ImportMeta {
  readonly env: ImportMetaEnv
}

// Define some common event types
interface CustomEvent<T = unknown> extends Event {
  detail: T
}

// Declare global JSX namespace
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: unknown
    }
  }
}

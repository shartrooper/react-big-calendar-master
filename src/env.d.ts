/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TOKEN_URL: string
  readonly VITE_CALENDAR_PASSWORD: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

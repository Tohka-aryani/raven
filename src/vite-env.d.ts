/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPENSKY_CLIENT_ID: string
  readonly VITE_OPENSKY_CLIENT_SECRET: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL del proxy server-side que habla con Gemini. Sólo URLs, nunca claves. */
  readonly VITE_AI_PROXY_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

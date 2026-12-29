/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_CURRENCY_LOCALE?: string;
  readonly VITE_CURRENCY_CODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

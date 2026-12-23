/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** NAVER Maps JavaScript API Client ID. 없으면 오픈스트리트맵 지도를 쓴다. */
  readonly VITE_NAVER_MAP_KEY_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

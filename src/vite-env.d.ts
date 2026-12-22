/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 네이버 지도 Client ID. 없으면 오픈스트리트맵 지도로 동작한다. (.env.example 참고) */
  readonly VITE_NAVER_MAP_KEY_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

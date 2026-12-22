귀훈님 작성 문서 입니다.

# 밥잘알 (BapJallal) 업데이트 내역 (CHANGELOG)

> **팀원 공유용 변경 이력**
> 모든 팀원이 한눈에 파악할 수 있도록 **무슨 기능을 / 언제 / 왜** 업데이트했는지 시간순으로 정리합니다.

---

## 2026-12-20 (`feature/part-1-setup`)

### 1. React + TypeScript + Vite 프론트엔드 기본 환경 세팅 (`chore`)
- **무엇을**: React, TypeScript, Vite, ESLint/Oxlint 기본 프로젝트 설정 및 `src/`, `public/` 초기 구조를 구성했습니다.
- **왜**: 8개 파트가 동일한 개발 환경(`npm run dev`, `npm run build`)에서 충돌 없이 병렬 개발을 시작할 수 있도록 공통 기반을 마련했습니다.
- **주요 파일**: `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`, `src/main.tsx`, `src/App.tsx`

### 2. 밥잘알 전역 디자인 토큰 CSS 구축 (`design`)
- **무엇을**: 브랜드 컬러(`#F5A623` / `#E67E22` / `#FFF7ED`), 라이트/다크 모드 토큰(`--bj-*`), 웹폰트(`Cafe24Surround`, `SweetVariable`), Google Material Symbols Rounded 아이콘 규칙을 `src/styles/tokens.css`에 선언했습니다.
- **왜**: 모든 파트에서 임의의 HEX 색상 하드코딩을 막고, 한 곳의 토큰만 참조해 일관된 UI와 다크 모드를 자동으로 맞추기 위해서입니다.
- **주요 파일**: `src/styles/tokens.css`

### 3. 기획서 · 통합 설계 계약서 · 프론트엔드 개발 가이드 정리 (`docs`)
- **무엇을**: 서비스 기획서, 통합 설계 계약서 v2.0, 프론트엔드 개발 가이드를 `docs/` 및 `docs/frontend/` 아래로 정리했습니다.
- **왜**: 팀원 5명이 각자 AI와 작업하더라도 동일한 데이터 키(`restaurantId`, `userId`), 라우트, 필터/점수 규칙, 테스트 기준(TC-01~12)을 따르게 하기 위해서입니다.
- **주요 파일**:
  - `docs/밥잘알_서비스기획서_수정본.md`
  - `docs/밥잘알_AI공동개발_통합설계계약서_v2.md`
  - `docs/frontend/밥잘알_프론트엔드_개발가이드.md`

### 4. 디자인 문서 4종 신설 · 폴더 구조화 · Figma MCP 원본 보존 규칙 (`docs`)
- **무엇을**:
  - 디자인 문서를 `docs/frontend/design/` 폴더로 통합하고, 역할별로 `DESIGN.md`, `STYLE_GUIDE.md`, `UI_GUIDELINES.md`, `UX_PRINCIPLES.md` 4개 문서를 새로 작성했습니다.
  - 모든 디자인 문서 상단에 **AI 프롬프트 캐싱 프리픽스(`cache_policy: static-prefix-first`)**를 적용했습니다.
  - `bapjallal.md`와 `DESIGN.md`에 **Figma MCP 자동 연결 지침**과 **원본 Figma 파일 직접 수정 금지(반드시 본인 계정으로 복제 후 작업)** 규칙을 추가했습니다.
  - `skill.md`의 하위 문서 경로 표를 새 폴더 구조에 맞게 업데이트했습니다.
- **왜**:
  - AI 에이전트가 디자인 철학·CSS 규칙·레이아웃·마이크로카피를 빠르고 정확하게 읽고(프롬프트 캐시 효율 극대화), 팀원이 원본 Figma 디자인 시스템을 실수로 덮어쓰는 사고를 방지하기 위해서입니다.
- **공식 Figma 원본 (보기·복제 전용)**: https://www.figma.com/design/xZgsQadej1tS3FyzwgYik3
  - `01 Foundations` (Variables 91개, Text/Effect Styles, 공식 로고 아이콘)
  - `02 Components` (심플·Anti-Slop 공통 컴포넌트 11종 + `BrandLogo`)
  - `03 Domain & Landing Draft` (도메인·오버레이 컴포넌트 13종 + Landing A 확정안 Mobile/Desktop + 나머지 10개 전체 화면 초안)

---

## 2026-12-21 (`feature/part-1-setup`)

### 5. 주소 연결 · 공통 타입 · 데이터 통로 · 404 (`feat`)
- **무엇을**:
  - React Router를 설치하고 주소 12개를 임시 페이지에 연결했습니다 (`src/app/router.tsx`, `src/pages/`). 없는 주소는 404 화면으로 갑니다.
  - 계약서 v2의 데이터 모양을 공통 타입으로 적었습니다 (`src/types/index.ts`).
  - 예시 데이터를 꺼내 쓰는 통로를 만들었습니다 (`src/services/`). 1km 반경, 걸러 보기, 정렬, 점심 적합도, 데모 로그인, 후기 쓰기·수정·삭제, 찜, 알림 설정이 계약서의 API와 같은 입력·출력으로 동작합니다.
  - 여러 화면에 겹치는 문구(`src/constants/labels.ts`)와 주소(`src/constants/routes.ts`)를 한 곳에 모았습니다.
  - 예시 데이터 형식을 보여 주는 최소 샘플을 넣었습니다 (`src/mocks/`, 식당 4곳). 형식 설명은 `src/mocks/README.md`에 있습니다.
  - Vite 기본 예제 화면과 예제 그림 파일을 지웠습니다.
- **왜**: 2~8번 파트가 자기 페이지 파일만 바꾸면 바로 화면이 뜨고, 모두 같은 데이터 모양과 같은 계산(거리·점수·걸러 보기)을 쓰게 하기 위해서입니다.
- **다른 파트가 할 일**: 자기 페이지 파일(`src/pages/…Page.tsx`)의 임시 화면을 실제 화면으로 바꿉니다. 데이터는 `import { restaurantService } from '../services'`로만 가져옵니다.

---

## 2026-12-21 (`feature/part-4-map`)

### 6. 회사 위치 선택 · 1km 지도 (`feat`)
- **무엇을**:
  - 회사 위치 선택 화면(`/location`): 회사 검색, 선택, "1km 지도 보기" · "목록으로 보기".
  - 1km 지도 화면(`/map`): 실제 지도(오픈스트리트맵) 위에 1km 원, 회사 위치, 식당 핀, 선택한 식당 요약, 가까운 순서 목록.
  - 지도 전용 부품과 계산은 `src/features/map/`, 회사 쿼리 도우미는 `src/features/location/`에 있습니다.
- **정한 것**:
  - 지도는 Leaflet + 오픈스트리트맵을 씁니다. API 키가 필요 없습니다.
  - 지도 그림을 받지 못하면(인터넷 끊김 등) 직접 그린 모의 지도로 대신 보여 주고 "시연용 모의 지도예요"를 붙입니다.
  - 선택한 회사는 계약서대로 주소 쿼리 `?companyId=`로 넘깁니다.
- **새 라이브러리**: `leaflet`(지도), `@types/leaflet`(타입). 이 브랜치를 받은 뒤 `npm install`을 한 번 실행합니다.
- **다른 파트가 알 것**: 목록(`/restaurants`)도 `?companyId=`를 읽어야 합니다. `withCompany(ROUTES.RESTAURANTS, companyId)`로 만든 주소가 넘어갑니다.

### 7. 전국 위치 검색과 실제 식당 (`feat`)
- **무엇을**:
  - `/location`에서 전국의 역 · 건물 · 동네를 검색해 고를 수 있습니다. 검색어가 없으면 지금처럼 시연용 회사가 나옵니다.
  - 실제 장소를 고르면 1km 안의 실제 식당 이름과 위치를 오픈스트리트맵에서 불러옵니다 (`src/services/osmPlaces.ts`). API 키는 필요 없습니다.
  - 식당이 30곳을 넘으면 지도에 점으로 보이고, 고르면 이름이 나옵니다.
- **바뀐 데이터 모양 (모두 확인)**:
  - 식당의 `category`가 `null`일 수 있습니다. 화면에는 "음식 종류 미확인"으로 보여 줍니다.
  - `Company`에 `isDemo`가 생겼습니다. 실제 장소와 실제 식당은 `isDemo: false`입니다.
- **한계**: 실제 식당은 가격 · 음식 종류 · 인원 · 혼밥 · 룸 · 점수를 모두 모릅니다. 이 조건으로 거르면 결과가 0곳입니다. 조건 검색 · 비교 · 점수는 시연용 회사로 보여 줍니다.
- **5 · 6번이 할 일**: 실제 식당이 나오는 화면에 "© OpenStreetMap" 출처를 표시합니다. 불러오는 데 몇 초 걸리므로 불러오는 중 안내가 필요합니다.

### 8. 지도와 실제 식당을 카카오로 (`feat`)
- **무엇을**: 카카오 키가 있으면 위치 검색 · 실제 식당 · 지도를 카카오로 보여 줍니다. 키가 없거나 실패하면 7번의 오픈스트리트맵 방식으로 자동 전환됩니다.
- **좋아진 점**: 실제 식당의 음식 종류를 알 수 있어 음식 종류로 거를 수 있습니다. 요약에 "카카오맵에서 메뉴 · 가격 보기" 링크가 있습니다 (`placeUrl`).
- **그대로인 한계**: 카카오도 가격 · 인원 · 혼밥 · 룸 · 평점은 주지 않습니다.
- **카카오로 보려면 (각자 한 번)**: `.env.example`을 복사해 `.env`를 만들고 `VITE_KAKAO_MAP_KEY`에 JavaScript 키를 넣은 뒤 개발 서버를 다시 띄웁니다. `.env`는 커밋하지 않습니다.
- **링크 공유 주의**: 카카오는 ID로 식당을 다시 찾는 기능이 없습니다. 식당 · 위치 주소를 다른 기기에서 열면 찾지 못합니다.

### 9. 공통 헤더 · 아래쪽 탭 · 검색창과 목록용 계산 (`feat`)
- **무엇을**:
  - 모든 화면에 헤더, 모바일(767px 이하)에 아래쪽 탭이 나옵니다. 랜딩에 검색창과 "1km 맛집 바로 보기"가 있습니다.
  - 목록 · 비교용 계산을 `src/utils/filters.ts`에 추가했습니다: `parseRestaurantQuery`, `serializeRestaurantQuery`, `countActiveFilters`, `parseCompareIds`, `serializeCompareUrl`, `formatPriceKRW`. 거리 표기는 `src/utils/distance.ts`의 `formatDistanceM`입니다.
  - 식당 카드에 대표 메뉴 이름(`representativeMenuName`), 통로에 `restaurantService.getByIds`가 생겼습니다.
- **바뀐 동작**: 검색어가 식당 이름 · 지역뿐 아니라 음식 종류 · 대표 메뉴 이름에서도 찾습니다.
- **화면 아래나 위에 고정하는 요소를 만들 때**: 헤더와 탭에 가려지지 않게 `var(--layout-header-height)`, `var(--layout-tab-height)`를 씁니다.
---

## 2026-12-22 (`feature/part-4-map`)

### 10. 지도를 네이버로, 카카오는 제거 (`feat`)
- **무엇을**: 지도 화면을 네이버 지도로 바꾸고 카카오 코드와 키(`VITE_KAKAO_MAP_KEY`)를 모두 뺐습니다. 8번은 더 이상 쓰지 않습니다.
- **지도 순서**: 네이버 지도 → (키가 없거나 인증 실패) 오픈스트리트맵 → (인터넷 끊김) 모의 지도.
- **위치 검색과 실제 식당**: 7번의 오픈스트리트맵 자료를 씁니다. 네이버의 장소 검색은 비밀 키를 숨길 서버가 필요하고 한 번에 5곳까지만 주어서 쓰지 않았습니다.
- **줄어든 것**: 실제 식당 수가 지역에 따라 크게 줄고(역삼역 378 → 344곳, 서면역 396 → 99곳, 판교역 222 → 99곳, 제주시청 362 → 61곳), 불러오는 데 6~7초쯤 걸립니다. 음식 종류가 "미확인"이라 음식 종류로 거르면 0곳입니다. 조건 검색은 시연용 회사로 보여 줍니다.
- **링크**: 실제 식당의 "네이버 지도에서 메뉴 · 가격 보기"는 네이버 지도에서 지역과 식당 이름으로 찾은 결과를 엽니다 (`placeUrl`).
- **네이버로 보려면 (각자 한 번)**: `.env.example`을 보고 `.env`에 `VITE_NAVER_MAP_KEY_ID`를 넣은 뒤 개발 서버를 다시 띄웁니다. Client Secret은 넣지 않습니다. `.env`는 커밋하지 않습니다.

### 11. 화면을 옮겨도 고른 회사 유지 (`fix`)
- **고친 것**: 아래쪽 탭(지도 · 맛집 · 비교)이나 홈 · 마이를 거치면 고른 회사가 풀리던 문제를 고쳤습니다. 헤더에 고른 회사 이름이 나옵니다.
- **방법**: 주소의 `?companyId=`가 그대로 기준입니다. 공통 틀(`src/app/useSelectedCompany.ts`)이 마지막 회사를 기억했다가, 회사가 빠진 주소로 가면 붙여 줍니다. 각 페이지는 바꿀 것이 없습니다.
- **2번 파트가 알 것**: `BottomNav`에 `companyId`가 생겼습니다.
- **한계**: 홈 · 마이처럼 주소에 회사가 없는 화면에서 새로고침하면 회사를 다시 골라야 합니다.

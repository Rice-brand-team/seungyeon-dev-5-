---
doc_id: bapjallal-design-overview
doc_role: design-philosophy-color-typography
version: "1.0.0"
lang: ko
cache_policy: static-prefix-first
source_of_truth: docs/frontend/design/bapjallal.md
figma_master: "https://www.figma.com/design/xZgsQadej1tS3FyzwgYik3"
---
<!-- AI Prompt Cache Prefix: 이 블록과 아래 문서 원문은 정적 디자인 기준 프리픽스입니다. 상단을 수정하지 말고 파트별 임시 지시는 프롬프트 뒤에 추가하세요. -->

# DESIGN.md — 밥잘알 (BapJallal) 디자인 철학 · 컬러 · 폰트 요약

> **AI 에이전트용 핵심 디자인 요약서**
> 전체 상세 토큰과 컴포넌트 계약은 `docs/frontend/design/bapjallal.md`를 따르며, 데이터·API·라우트 계약 충돌 시 `docs/밥잘알_AI공동개발_통합설계계약서_v2.md`를 우선한다.

---

## 1. 디자인 철학 (Anti-Slop · 화이트 절제 · 신뢰 우선)

밥잘알은 **"회사 근처 점심을 3분 만에 대신 정리해 주는 센스 있는 동료"**다.
화려한 장식 대신 **높은 가독성, 넉넉한 화이트 여백, 단일 포인트 컬러 절제**로 AI 슬롭(과잉 배지·그라디언트·글래스모피즘·이중 테두리) 없는 실용적인 한국형 모바일/웹 UI를 지향한다.

| 원칙 | 실행 기준 | 금지 사항 |
|---|---|---|
| **화이트 절제 (70/20/10)** | 화이트 캔버스(`#FFFFFF`) 70%+, 크림/웜그레이(`#FFF7ED`/`#F5F3F0`) 20%, 브랜드 앰버/오렌지 10% 이하 | 배경 그라디언트, 네온/글로우 효과, 과도한 컬러 남발 |
| **단일 탐색 흐름** | 위치 선택 → 1km 지도/목록 → 필터 → 2~3개 비교 → 상세의 명확한 단계 분리 | 한 화면 정보 과밀, 배지 4~5개 중첩 |
| **실제 UI 중심 (Anti-Slop)** | 랜딩·프리뷰에서도 가짜 아이콘 나열 대신 실제 식당 카드·비교 행을 노출 | 장식용 2px 보더, 좌측 컬러 바(left-rail), 스켈레톤 쉬머 |
| **투명한 신뢰** | 시연 데이터·모의 지도·평가 부족(3건 미만)·미확인(`null`)을 숨기지 않고 명시 | 근거 없는 "가장 신뢰할 수 있는" 과장 문구 |

---

## 2. 브랜드 컬러 & WCAG AA 대비 규칙

### 2.1 핵심 팔레트 (Light / Dark)
| 역할 | CSS 토큰 | Light | Dark (`[data-theme="dark"]`) | 용도 |
|---|---|---|---|---|
| Primary CTA | `--bj-fill-primary` | `#F5A623` | `#F7B038` | 화면당 1개 핵심 액션 버튼 |
| Primary Hover | `--bj-fill-primary-hover` | `#DF8E0E` | `#E59A1C` | Primary 버튼 호버·눌림 |
| Accent | `--bj-fill-accent` | `#E67E22` | `#F59B42` | 포커스 링, 지도 핀 테두리, 활성 아이콘 |
| Accent Text (AA) | `--bj-text-accent` | `#C9640E` | `#F59B42` | 흰/크림 배경 위 강조 텍스트·링크·점수 |
| Canvas | `--bj-bg-canvas` | `#FFFFFF` | `#181715` | 기본 화면 배경 (순수 검정 금지) |
| Brand Surface | `--bj-bg-surface` | `#FFF7ED` | `#2C2217` | 강조 카드, 비교 우위 셀, 약한 브랜드 바탕 |
| Subtle Surface | `--bj-bg-subtle` | `#F5F3F0` | `#292623` | 입력창 기본 배경, 보조 버튼 |
| Primary Text | `--bj-text-primary` | `#222222` | `#F5F3F0` | 기본 본문, Primary 버튼 위 텍스트 |
| Secondary Text | `--bj-text-secondary` | `#57534E` | `#C5BFB8` | 설명, 주소, 메타 텍스트 |
| Hairline Border | `--bj-border-default` | `#E8E4DF` | `#35322E` | 기본 1px 카드·구분선 |
| Danger / Heart | `--bj-red-500` | `#E5484D` | `#F26469` | 에러, 삭제 액션, 찜 하트 활성 |
| Success | `--bj-green-500` | `#1F8A5B` | `#34B37B` | 혼밥 가능, 성공 토스트 체크 |
| Info / Demo | `--bj-blue-500` | `#2E7CF6` | `#5B9BFF` | 1km 지도 반경, 시연 데이터 안내 |

### 2.2 필수 대비 규칙 (위반 금지)
- **`#F5A623` (Primary) 위 텍스트**: 반드시 **`#222222`** (대비 ~7.6:1). **흰색(`#FFFFFF`) 절대 금지.**
- **흰색/크림 배경 위 오렌지 텍스트**: 반드시 **`#C9640E`** (WCAG AA ≥ 4.5:1). `#F5A623` 본문 텍스트 사용 금지.

---

## 3. 폰트 · 타이포그래피 · 아이콘 규칙

| 역할 | 웹 폰트 (CSS) | Figma 프리뷰 폴백 | 사용 범위 |
|---|---|---|---|
| **메인 로고** | `Cafe24Surround` | `Noto Sans KR Black` | 상단 헤더 워드마크(`밥잘알`), 히어로 브랜드 타이틀만 허용 |
| **UI · 본문 · 제목** | `SweetVariable`, `Sweet` | `Noto Sans KR` | 모든 헤딩, 카드, 버튼, 입력창, 표, 배지 (기본 본문 `15px / 1.50`) |
| **아이콘** | `Material Symbols Rounded` | `Material Symbols Rounded` | 기본 `FILL 0`, 활성 탭·찜 하트·채운 별점만 `FILL 1` (`16 / 20 / 24px`) |

- **고정폭 숫자 (`font-variant-numeric: tabular-nums`) 필수**: 가격(`9,000원`), 거리(`420m`), 점심 적합도(`82점`), 좌석(`최대 4인`), 리뷰 수(`리뷰 8`).

---

## 4. Figma 마스터 파일 & 원본 보존 규칙

- **공식 원본 Figma (View-Only)**: `https://www.figma.com/design/xZgsQadej1tS3FyzwgYik3`
  - `01 Foundations` (Variables 91개, Text Styles 16개, Effect Styles 5개, 공식 로고 아이콘)
  - `02 Components` (공통 컴포넌트 11종 + `BrandLogo`)
  - `03 Domain & Landing Draft` (도메인·오버레이 컴포넌트 13종 + Landing A 확정안 + 전체 10개 화면 초안)
- **에이전트 필수 규칙**:
  1. 작업 전 현재 에이전트에 **Figma MCP**가 연결되어 있는지 확인하고, 미설치 시 설치·실행한다.
  2. **원본 파일 직접 수정 절대 금지**: 원본 파일(`xZgsQadej1tS3FyzwgYik3`)은 읽기·참조 전용으로 보존하며, 수정·추가 작업은 반드시 **본인 Figma 계정(Drafts)으로 복제(Duplicate)하거나 새 파일로 복사한 사본**에서만 진행한다.

---

## 5. 디자인 문서 맵 (`docs/frontend/design/`)

| 파일 | 역할 | 언제 읽는가 |
|---|---|---|
| `DESIGN.md` (본 문서) | 디자인 철학, 컬러, 폰트, Figma 마스터 요약 | 모든 UI/UX 작업 시작 시 가장 먼저 |
| `STYLE_GUIDE.md` | CSS 토큰, 컴포넌트 상태, 코드·네이밍 컨벤션 | 컴포넌트 스타일·CSS Modules 작성 시 |
| `UI_GUIDELINES.md` | 화면 레이아웃, 360/768/1280px 반응형, 오버레이·접근성 | 페이지 배치·반응형·오버레이 구현 시 |
| `UX_PRINCIPLES.md` | 직장인 3분 점심 UX 원칙, 해요체 마이크로카피, 도메인 문구 | 카피·빈 상태·에러·신뢰 배지 작성 시 |
| `bapjallal.md` | 전체 디자인 토큰 CSS 원문 및 통합 상세 기준서 | `tokens.css` 복사 및 전체 스펙 검증 시 |

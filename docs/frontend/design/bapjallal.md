---
name: 밥잘알
slug: bapjallal
category: food-discovery
version: "1.0.0"
lang: ko
tagline: "3분 만에 결정하는 점심, 밥잘알"
cache_policy: static-prefix-first
colors:
  ## Brand (Warm Amber & Orange)
  primary: "{colors.amber-500}"
  accent: "{colors.orange-500}"
  amber-500: oklch(0.775 0.156 75)      # #F5A623 — 메인 브랜드 컬러, Primary CTA 채움(텍스트는 반드시 grey-900)
  amber-600: oklch(0.705 0.158 68)      # #DF8E0E — Primary CTA hover/active 단계
  amber-400: oklch(0.835 0.135 80)      # #F8BE56 — 보조 하이라이트, 별점 채움
  amber-200: oklch(0.925 0.068 82)      # #FDE4B4 — 강조 보더, 선택된 배지 테두리
  amber-100: oklch(0.962 0.032 80)      # #FEF1D8 — 약한 브랜드 칩/배지 배경
  amber-50: oklch(0.978 0.016 74)       # #FFF7ED — 기본 surface(카드 강조 영역, 브랜드 약한 바탕)
  orange-500: oklch(0.678 0.157 52)     # #E67E22 — Accent 컬러, 활성 상태·포커스 링·아이콘 강조
  orange-600: oklch(0.585 0.155 46)     # #C9640E — 흰/크림 배경 위 접근성 충족(WCAG AA) 오렌지 텍스트·링크
  orange-700: oklch(0.505 0.142 44)     # #A84F08 — Accent pressed 단계
  orange-50: oklch(0.965 0.025 56)      # #FFF1E6 — 활성 필터/선택 강조 바탕

  ## Neutral Greyscale (Clean Charcoal, never pure black)
  grey-900: oklch(0.252 0.000 0)        # #222222 — 기본 본문 텍스트, Primary 버튼 위 텍스트
  grey-800: oklch(0.340 0.004 60)       # #383634 — 서브 헤딩, 강한 라벨
  grey-700: oklch(0.455 0.006 60)       # #57534E — 보조 본문(설명, 주소, 메타)
  grey-600: oklch(0.565 0.006 60)       # #76716B — 캡션, 비활성 아이콘
  grey-500: oklch(0.665 0.006 60)       # #958F88 — 힌트 텍스트, 보조 라벨
  grey-400: oklch(0.768 0.005 60)       # #B5AFA8 — 비활성 텍스트, 강한 구분선
  grey-300: oklch(0.862 0.004 60)       # #D4CFC9 — 체크박스/스위치 비활성 보더
  grey-200: oklch(0.922 0.004 60)       # #E8E4DF — 기본 1px 헤어라인 보더·구분선
  grey-100: oklch(0.962 0.003 60)       # #F5F3F0 — 보조 표면, 입력창 resting 배경, 보조 버튼
  grey-50: oklch(0.984 0.002 60)        # #FAF9F7 — 아주 연한 섹션 배경
  white: oklch(1.000 0.000 0)           # #FFFFFF — 기본 캔버스 배경

  ## Semantic
  red-500: oklch(0.615 0.200 22)        # #E5484D — 에러, 파괴적 액션, 찜 하트 활성
  red-50: oklch(0.955 0.028 18)         # #FDECEC — 에러/경고 약한 배지 배경
  green-500: oklch(0.560 0.132 156)     # #1F8A5B — 성공, 혼밥/예약 가능 긍정 배지
  green-50: oklch(0.955 0.028 156)      # #E8F7F0 — 성공 약한 배지 배경
  blue-500: oklch(0.605 0.185 256)      # #2E7CF6 — 정보, 지도 1km 반경·거리 안내
  blue-50: oklch(0.955 0.022 252)       # #EBF3FF — 정보·시연 데이터 안내 배지 배경

  ## Semantic Alpha & Overlay
  fg-tertiary: oklch(0.252 0.000 0 / 0.56)    # 흐린 메타 텍스트
  fg-quaternary: oklch(0.252 0.000 0 / 0.30)  # placeholder
  line-subtle: oklch(0.252 0.000 0 / 0.08)    # 표면 위 미세 카드 보더
  bg-overlay: oklch(0.150 0.000 0 / 0.52)     # 모달·바텀시트 스크림
  press-overlay: oklch(0.150 0.000 0 / 0.14)  # 밝은 버튼(amber/grey) pressed tint

  ## Dark Palette (Adaptive — [data-theme="dark"])
  dark-bg-canvas: oklch(0.205 0.004 60)       # #181715 — 다크 기본 캔버스(순수 검정 지양)
  dark-bg-layered: oklch(0.245 0.005 60)      # #22201D — 다크 카드/겹친 표면
  dark-bg-float: oklch(0.285 0.006 60)        # #2B2824 — 다크 모달/시트/떠 있는 표면
  dark-amber-50: oklch(0.270 0.032 62)        # #2C2217 — 다크 브랜드 약한 바탕(surface)
  dark-amber-500: oklch(0.795 0.156 76)       # #F7B038 — 다크 Primary CTA 채움(텍스트는 #222222)
  dark-amber-600: oklch(0.735 0.158 70)       # #E59A1C — 다크 Primary hover/active
  dark-orange-500: oklch(0.745 0.150 56)      # #F59B42 — 다크 Accent 텍스트/아이콘/포커스(WCAG AA ≥ 4.5:1)
  dark-orange-50: oklch(0.290 0.042 52)       # #362517 — 다크 활성 필터/선택 바탕
  dark-grey-900: oklch(0.962 0.003 60)        # #F5F3F0 — 다크 primary text
  dark-grey-700: oklch(0.805 0.006 60)        # #C5BFB8 — 다크 secondary text
  dark-grey-500: oklch(0.625 0.006 60)        # #8F8982 — 다크 힌트/비활성 아이콘
  dark-grey-300: oklch(0.425 0.006 60)        # #524D47 — 다크 강한 보더
  dark-grey-200: oklch(0.325 0.005 60)        # #35322E — 다크 1px 헤어라인 보더
  dark-grey-100: oklch(0.275 0.005 60)        # #292623 — 다크 입력창/보조 버튼 배경
  dark-red-500: oklch(0.675 0.195 22)         # #F26469 — 다크 에러/찜 하트
  dark-red-50: oklch(0.270 0.045 20)          # #381D1E — 다크 에러 배지 배경
  dark-green-500: oklch(0.690 0.140 156)      # #34B37B — 다크 성공/긍정 배지
  dark-green-50: oklch(0.265 0.038 156)       # #173024 — 다크 성공 배지 배경
  dark-blue-500: oklch(0.695 0.165 256)       # #5B9BFF — 다크 정보/1km 반경
  dark-blue-50: oklch(0.265 0.042 256)        # #19283D — 다크 정보/시연 배지 배경

fonts:
  logo-family: "'SchoolSafeMicrocosm', 'Cafe24Surround', 'SweetVariable', 'Sweet', sans-serif"
  fallback-logo-src: "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2105_2@1.0/Cafe24Ssurround.woff"
  fallback-logo-reference: "https://noonnu.cc/font_page/669"
  ui-family: "'SchoolSafeMicrocosm', 'SweetVariable', 'Sweet', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif"
  primary-font-src: "https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/"
  primary-font-weights: "100, 200, 300, 400, 500, 600, 700, 800, 900"
  fallback-ui-variable-src: "https://cdn.jsdelivr.net/gh/Project-Noonnu/2611030107@font-variable-1150/variable-1150/SUITE-Variable.woff2"
  fallback-ui-static-base: "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-2@1.0/"
  fallback-ui-reference: "https://noonnu.cc/font_page/1150"
  icon-family: "'Material Symbols Rounded'"
  icon-src: "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400..600,0..1,0&display=swap"
  icon-license: "Apache-2.0 (Google Material Symbols)"

typography:
  logo-mark:
    fontFamily: "{fonts.logo-family}"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 1.20
    letterSpacing: -0.010em
  logo-hero:
    fontFamily: "{fonts.logo-family}"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 1.20
    letterSpacing: -0.015em
  display-1:
    fontFamily: "{fonts.ui-family}"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: -0.020em
  h1:
    fontFamily: "{fonts.ui-family}"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.30
    letterSpacing: -0.020em
  h2:
    fontFamily: "{fonts.ui-family}"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.30
    letterSpacing: -0.020em
  h3:
    fontFamily: "{fonts.ui-family}"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: -0.015em
  title-1:
    fontFamily: "{fonts.ui-family}"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.40
    letterSpacing: -0.010em
  title-2:
    fontFamily: "{fonts.ui-family}"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: -0.010em
  body-1:
    fontFamily: "{fonts.ui-family}"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: -0.005em
  body-2:
    fontFamily: "{fonts.ui-family}"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: -0.005em
  body-3:
    fontFamily: "{fonts.ui-family}"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: 0em
  label-l:
    fontFamily: "{fonts.ui-family}"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.005em
  label-m:
    fontFamily: "{fonts.ui-family}"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.005em
  label-s:
    fontFamily: "{fonts.ui-family}"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: 0em
  caption:
    fontFamily: "{fonts.ui-family}"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.40
    letterSpacing: 0em
  caption-s:
    fontFamily: "{fonts.ui-family}"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.40
    letterSpacing: 0em

spacing:
  space-1: 4px
  space-2: 8px
  space-3: 12px
  space-4: 16px
  space-5: 20px
  space-6: 24px
  space-7: 28px
  space-8: 32px
  space-10: 40px
  space-12: 48px
  space-16: 64px

rounded:
  radius-xs: 4px       # 아주 작은 상태 점/태그
  radius-s: 8px        # 인라인 배지, 시설 태그
  radius-m: 12px       # 기본 카드, 입력창, M 버튼 (밥잘알 표준 라운드)
  radius-l: 14px       # L 버튼 (48px), 토스트
  radius-xl: 16px      # XL 버튼 (56px), 주요 카드
  radius-2xl: 20px     # 바텀시트, 다이얼로그
  radius-3xl: 24px     # 대형 강조 카드, 플로팅 탭바
  radius-full: 999px   # 필터 칩, 필 버튼, 배지 캡슐

elevation:
  shadow-1: "0 1px 2px rgba(34, 34, 34, 0.05), 0 1px 1px rgba(34, 34, 34, 0.04)"     # 메뉴, 세그먼트 활성
  shadow-2: "0 4px 12px rgba(34, 34, 34, 0.07), 0 1px 2px rgba(34, 34, 34, 0.04)"    # 툴팁, 지도 핀 팝오버
  shadow-3: "0 12px 32px rgba(34, 34, 34, 0.12), 0 2px 6px rgba(34, 34, 34, 0.06)"   # 다이얼로그
  shadow-toast: "0 8px 24px rgba(34, 34, 34, 0.16)"                                  # 토스트
  shadow-sheet: "0 -2px 12px rgba(34, 34, 34, 0.07)"                                 # 바텀시트

motion:
  ease: "cubic-bezier(0.22, 0.61, 0.36, 1)"
  ease-out: "cubic-bezier(0.16, 1, 0.3, 1)"
  dur-fast: 120ms
  dur-base: 200ms
  dur-slow: 320ms

opacity:
  disabled: 0.30
---

# 밥잘알 (BapJallal) — UI/UX Design Guide (`bapjallal.md`)

> **AI 바이브 코딩 단일 UI/UX 기준서 (Single Source of Truth)**
> 본 문서는 토스 디자인 시스템(`docs/toss.md`)의 절제된 정보 위계·공격적 라운드·해요체 UX·모바일 퍼스트 인터랙션 문법을 기반으로, **밥잘알(직장인 점심 맛집 탐색 웹서비스)**의 브랜드 컬러(`#F5A623`, `#E67E22`, `#FFF7ED`), 전용 웹폰트(`SchoolSafeMicrocosm`), Google Material Symbols Rounded 아이콘, 도메인 규칙(`docs/밥잘알_AI공동개발_통합설계계약서_v2.md`)을 결합한 UI/UX 가이드다.
>
> - **작업 규칙 및 변경 금지 규칙**: 루트 `skill.md`를 가장 먼저 따르며, 협업(브랜치·커밋·PR)은 `docs/CONTRIBUTING.md`를 따른다.
> - **데이터·API·라우트 계약 충돌 시**: `docs/밥잘알_AI공동개발_통합설계계약서_v2.md`를 우선한다.
> - **시각·레이아웃·컴포넌트·카피 규칙**: 본 문서(`docs/bapjallal.md`)를 최우선으로 따른다. (구현 언어: **TypeScript `.ts`/`.tsx`** + CSS Modules `.module.css`, 공용 문구: `src/constants/labels.ts`)
> - **프롬프트 캐싱 규칙**: 본 문서의 상단(Frontmatter ~ Section 10)은 불변 정적 프리픽스로 유지한다. 파트별 작업 지시나 임시 메모는 본 문서를 수정하지 말고 별도 프롬프트 뒤에 붙인다.

---

## 1. Brand & UX Philosophy

밥잘알은 **"회사 근처 점심을 3분 만에 대신 정리해 주는 센스 있는 동료"**로 포지셔닝한다.
슬로건은 **"3분 만에 결정하는 점심, 밥잘알"**이며, 직장인이 회사 반경 1km 이내 식당을 가격·거리·인원·혼밥·룸 조건으로 빠르게 비교하고 결정하도록 돕는다.

- **핵심 UX 원칙 (TDS 문법 차용 + 밥잘알 도메인 특화)**
  1. **탐색 흐름 단일화**: `회사 위치 선택 → 1km 지도/목록 → 필터/정렬 → 2~3개 비교 → 식당 상세`의 핵심 흐름을 최우선으로 둔다. 한 화면에 모든 정보를 과밀하게 쌓지 않고 검색 결과와 식당 상세를 명확히 분리한다.
  2. **따뜻하지만 절제된 캔버스**: 기본 배경은 깨끗한 화이트(`#FFFFFF`)로 유지하고, 카드·강조 영역에 아주 연한 크림 서피스(`#FFF7ED`)를 쓴다. 메인 브랜드 노랑(`#F5A623`)과 주황(`#E67E22`)은 주요 CTA·활성 필터·핵심 배지 등 시선이 모여야 할 곳에만 집중 사용한다.
  3. **신뢰와 투명성 우선**: 가데이터(시연 데이터)는 모든 데이터 기반 화면에 **"시연용 가상 데이터"**로 명시한다. 리뷰 표본이 3건 미만이면 점수를 숨기고 **"평가 부족"**으로 표기하며, 미확인 시설 정보(`null`)는 추측하지 않고 **"미확인"**으로 표시한다. 검증되지 않은 "기존 서비스보다 더 신뢰할 수 있다"는 과장 카피는 사용하지 않는다.
  4. **해요체(대화형 존댓말) 통일**: 모든 화면 UI 카피, 빈 상태, 에러 안내, 확인 다이얼로그는 담백한 **해요체(`~요`)**를 사용한다. 격식체(`~합니다/~십시오`), 단정형(`~다`), 과도한 챗봇/감탄사 톤(`~해보세요!`, `최고의 맛집!`)은 금지한다.

---

## 2. CSS Webfont & Design Tokens (복사해 `src/styles/tokens.css`에 즉시 적용)

AI가 스타일을 작성할 때는 아래 `@font-face`와 `:root` CSS Custom Properties를 그대로 `src/styles/tokens.css`에 선언하고, 모든 컴포넌트 CSS Modules에서 `var(--bj-*)` 토큰만 참조한다. **임의의 HEX 값 하드코딩을 금지한다.**

```css
/* ==========================================================================
   1. Webfonts
   ========================================================================== */

/* 브랜드 · UI 기본 글꼴: 학교안심 소우주 */
@font-face {
  font-family: 'SchoolSafeMicrocosm';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Thin.woff2') format('woff2');
  font-weight: 100;
  font-display: swap;
}
@font-face {
  font-family: 'SchoolSafeMicrocosm';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-ExtraLight.woff2') format('woff2');
  font-weight: 200;
  font-display: swap;
}
@font-face {
  font-family: 'SchoolSafeMicrocosm';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Light.woff2') format('woff2');
  font-weight: 300;
  font-display: swap;
}
@font-face {
  font-family: 'SchoolSafeMicrocosm';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Regular.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: 'SchoolSafeMicrocosm';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Medium.woff2') format('woff2');
  font-weight: 500;
  font-display: swap;
}
@font-face {
  font-family: 'SchoolSafeMicrocosm';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-SemiBold.woff2') format('woff2');
  font-weight: 600;
  font-display: swap;
}
@font-face {
  font-family: 'SchoolSafeMicrocosm';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Bold.woff2') format('woff2');
  font-weight: 700;
  font-display: swap;
}
@font-face {
  font-family: 'SchoolSafeMicrocosm';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-ExtraBold.woff2') format('woff2');
  font-weight: 800;
  font-display: swap;
}
@font-face {
  font-family: 'SchoolSafeMicrocosm';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611271113@hakgyoansimsowoojuttf-thin/hakgyoansimsowoojuttf-thin/HakgyoansimSowooju-Black.woff2') format('woff2');
  font-weight: 900;
  font-display: swap;
}

/* 구형 브라우저 대비 로고 폴백: 카페24 써라운드 */
@font-face {
  font-family: 'Cafe24Surround';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2105_2@1.0/Cafe24Ssurround.woff') format('woff');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

/* 구형 브라우저 대비 UI 폴백: 스위트 Variable */
@font-face {
  font-family: 'SweetVariable';
  src: url('https://cdn.jsdelivr.net/gh/Project-Noonnu/2611030107@font-variable-1150/variable-1150/SUITE-Variable.woff2') format('woff2');
  font-weight: 300 900;
  font-style: normal;
  font-display: swap;
}

/* 스위트 정적 폴백 (가변 폰트 미지원 환경 대비) */
@font-face {
  font-family: 'Sweet';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-2@1.0/SUITE-Light.woff2') format('woff2');
  font-weight: 300;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Sweet';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-2@1.0/SUITE-Regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Sweet';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-2@1.0/SUITE-Medium.woff2') format('woff2');
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Sweet';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-2@1.0/SUITE-SemiBold.woff2') format('woff2');
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Sweet';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-2@1.0/SUITE-Bold.woff2') format('woff2');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Sweet';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-2@1.0/SUITE-ExtraBold.woff2') format('woff2');
  font-weight: 800;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Sweet';
  src: url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2304-2@1.0/SUITE-Heavy.woff2') format('woff2');
  font-weight: 900;
  font-style: normal;
  font-display: swap;
}

/* ==========================================================================
   2. Design Tokens (:root)
   ========================================================================== */
:root {
  /* Font Families */
  --bj-font-logo: 'SchoolSafeMicrocosm', 'Cafe24Surround', 'SweetVariable', 'Sweet', sans-serif;
  --bj-font-ui: 'SchoolSafeMicrocosm', 'SweetVariable', 'Sweet', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;

  /* Brand Palette */
  --bj-amber-500: #F5A623;
  --bj-amber-600: #DF8E0E;
  --bj-amber-400: #F8BE56;
  --bj-amber-200: #FDE4B4;
  --bj-amber-100: #FEF1D8;
  --bj-amber-50: #FFF7ED;

  --bj-orange-500: #E67E22;
  --bj-orange-600: #C9640E;
  --bj-orange-700: #A84F08;
  --bj-orange-50: #FFF1E6;

  /* Neutral Greyscale */
  --bj-grey-900: #222222;
  --bj-grey-800: #383634;
  --bj-grey-700: #57534E;
  --bj-grey-600: #76716B;
  --bj-grey-500: #958F88;
  --bj-grey-400: #B5AFA8;
  --bj-grey-300: #D4CFC9;
  --bj-grey-200: #E8E4DF;
  --bj-grey-100: #F5F3F0;
  --bj-grey-50: #FAF9F7;
  --bj-white: #FFFFFF;

  /* Semantic Palette */
  --bj-red-500: #E5484D;
  --bj-red-50: #FDECEC;
  --bj-green-500: #1F8A5B;
  --bj-green-50: #E8F7F0;
  --bj-blue-500: #2E7CF6;
  --bj-blue-50: #EBF3FF;

  /* Semantic Role Tokens (컴포넌트에서는 아래 역할 토큰을 우선 사용) */
  --bj-bg-canvas: var(--bj-white);
  --bj-bg-surface: var(--bj-amber-50);
  --bj-bg-layered: var(--bj-white);
  --bj-bg-float: var(--bj-white);
  --bj-bg-subtle: var(--bj-grey-100);
  --bj-bg-overlay: rgba(24, 24, 24, 0.52);
  --bj-press-overlay: rgba(24, 24, 24, 0.14);

  --bj-text-primary: var(--bj-grey-900);
  --bj-text-secondary: var(--bj-grey-700);
  --bj-text-tertiary: rgba(34, 34, 34, 0.56);
  --bj-text-placeholder: rgba(34, 34, 34, 0.30);
  --bj-text-accent: var(--bj-orange-600);
  --bj-text-on-primary: var(--bj-grey-900);
  --bj-text-on-dark: var(--bj-white);

  --bj-fill-primary: var(--bj-amber-500);
  --bj-fill-primary-hover: var(--bj-amber-600);
  --bj-fill-accent: var(--bj-orange-500);
  --bj-fill-accent-hover: var(--bj-orange-600);
  --bj-fill-secondary: var(--bj-grey-100);
  --bj-fill-brand-weak: var(--bj-amber-50);

  --bj-border-default: var(--bj-grey-200);
  --bj-border-subtle: rgba(34, 34, 34, 0.08);
  --bj-border-strong: var(--bj-grey-300);
  --bj-border-focus: var(--bj-orange-500);
  --bj-border-brand: var(--bj-amber-200);

  /* Spacing (4px base, 8px primary rhythm) */
  --bj-space-1: 4px;
  --bj-space-2: 8px;
  --bj-space-3: 12px;
  --bj-space-4: 16px;
  --bj-space-5: 20px;
  --bj-space-6: 24px;
  --bj-space-7: 28px;
  --bj-space-8: 32px;
  --bj-space-10: 40px;
  --bj-space-12: 48px;
  --bj-space-16: 64px;

  /* Radius */
  --bj-radius-xs: 4px;
  --bj-radius-s: 8px;
  --bj-radius-m: 12px;
  --bj-radius-l: 14px;
  --bj-radius-xl: 16px;
  --bj-radius-2xl: 20px;
  --bj-radius-3xl: 24px;
  --bj-radius-full: 999px;

  /* Elevation */
  --bj-shadow-1: 0 1px 2px rgba(34, 34, 34, 0.05), 0 1px 1px rgba(34, 34, 34, 0.04);
  --bj-shadow-2: 0 4px 12px rgba(34, 34, 34, 0.07), 0 1px 2px rgba(34, 34, 34, 0.04);
  --bj-shadow-3: 0 12px 32px rgba(34, 34, 34, 0.12), 0 2px 6px rgba(34, 34, 34, 0.06);
  --bj-shadow-toast: 0 8px 24px rgba(34, 34, 34, 0.16);
  --bj-shadow-sheet: 0 -2px 12px rgba(34, 34, 34, 0.07);

  /* Motion */
  --bj-ease: cubic-bezier(0.22, 0.61, 0.36, 1);
  --bj-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --bj-dur-fast: 120ms;
  --bj-dur-base: 200ms;
  --bj-dur-slow: 320ms;

  /* Opacity */
  --bj-disabled-opacity: 0.30;

  color-scheme: light;
}

/* ==========================================================================
   3. Dark Mode Tokens ([data-theme="dark"] 또는 시스템 다크 모드)
   ========================================================================== */
:root[data-theme="dark"] {
  color-scheme: dark;

  --bj-bg-canvas: #181715;
  --bj-bg-surface: #2C2217;
  --bj-bg-layered: #22201D;
  --bj-bg-float: #2B2824;
  --bj-bg-subtle: #292623;
  --bj-bg-overlay: rgba(0, 0, 0, 0.68);
  --bj-press-overlay: rgba(255, 255, 255, 0.10);

  --bj-text-primary: #F5F3F0;
  --bj-text-secondary: #C5BFB8;
  --bj-text-tertiary: rgba(245, 243, 240, 0.58);
  --bj-text-placeholder: rgba(245, 243, 240, 0.34);
  --bj-text-accent: #F59B42;
  --bj-text-on-primary: #222222;
  --bj-text-on-dark: #F5F3F0;

  --bj-fill-primary: #F7B038;
  --bj-fill-primary-hover: #E59A1C;
  --bj-fill-accent: #F59B42;
  --bj-fill-accent-hover: #E67E22;
  --bj-fill-secondary: #292623;
  --bj-fill-brand-weak: #2C2217;

  --bj-border-default: #35322E;
  --bj-border-subtle: rgba(255, 255, 255, 0.08);
  --bj-border-strong: #524D47;
  --bj-border-focus: #F59B42;
  --bj-border-brand: #634622;

  --bj-red-500: #F26469;
  --bj-red-50: #381D1E;
  --bj-green-500: #34B37B;
  --bj-green-50: #173024;
  --bj-blue-500: #5B9BFF;
  --bj-blue-50: #19283D;

  --bj-shadow-1: 0 1px 2px rgba(0, 0, 0, 0.32), 0 1px 1px rgba(0, 0, 0, 0.24);
  --bj-shadow-2: 0 4px 12px rgba(0, 0, 0, 0.40), 0 1px 2px rgba(0, 0, 0, 0.28);
  --bj-shadow-3: 0 12px 32px rgba(0, 0, 0, 0.56), 0 2px 6px rgba(0, 0, 0, 0.36);
  --bj-shadow-toast: 0 8px 24px rgba(0, 0, 0, 0.52);
  --bj-shadow-sheet: 0 -2px 16px rgba(0, 0, 0, 0.44);
}

/* ==========================================================================
   4. Google Material Symbols Rounded (오픈소스 Apache-2.0)
   index.html <head>에 아래 stylesheet <link>를 추가해 사용한다:
   https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400..600,0..1,0&display=swap
   ========================================================================== */
.material-symbols-rounded {
  font-family: 'Material Symbols Rounded';
  font-weight: normal;
  font-style: normal;
  font-size: 24px;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  word-wrap: normal;
  direction: ltr;
  color: currentColor;
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  -webkit-font-smoothing: antialiased;
  user-select: none;
}

.material-symbols-rounded--filled {
  font-variation-settings: 'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 24;
}

.material-symbols-rounded--sm { font-size: 16px; font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 20; }
.material-symbols-rounded--md { font-size: 20px; font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 20; }
.material-symbols-rounded--lg { font-size: 24px; font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
```

---

## 3. Color System & Contrast Rules

토스의 4계층 컬러 구조(`Target × Role × Variant × Level`)를 밥잘알 팔레트에 맞춰 운용한다.

### 3.1 브랜드 컬러 대비 필수 규칙 (WCAG AA)
노랑(`#F5A623`)과 주황(`#E67E22`)은 파랑(`#3182F6`)보다 명도가 높다. 아래 대비 규칙을 위반하면 가독성이 급락하므로 반드시 지킨다.

| 표면 / 배경 | 허용 텍스트 색 | 금지 조합 | 용도 |
|---|---|---|---|
| `--bj-amber-500` (`#F5A623`) | `--bj-grey-900` (`#222222`, 대비 ~7.6:1) | 흰색(`#FFFFFF`) 금지 | Primary CTA 버튼, 핵심 강조 채움 |
| `--bj-orange-500` (`#E67E22`) | `--bj-grey-900` 또는 아이콘/보더 | 작은 흰색 본문 금지 | 포커스 링, 활성 탭 밑줄, 지도 핀, 강조 아이콘 |
| `--bj-white` / `--bj-amber-50` | `--bj-orange-600` (`#C9640E`, 대비 ≥ 4.5:1) | `#F5A623` 본문 텍스트 금지 | 브랜드 텍스트 링크, 활성 필터 라벨, 강조 점수 |
| `--bj-grey-900` (`#222222`) | `--bj-white` (`#FFFFFF`) | 어두운 회색 금지 | 토스트, 선택된 필터 칩(active), 툴팁 |

### 3.2 색상 사용 비율 & 다크 모드 규칙
- **화이트 캔버스(`#FFFFFF`)**: 라이트 모드에서 화면 면적의 70% 이상 유지.
- **크림 서피스(`#FFF7ED`) & 웜 그레이(`#F5F3F0`)**: 강조 카드, 비교 요약 박스, 입력창 배경, 보조 버튼으로 20% 내외.
- **브랜드 노랑(`#F5A623`) & 주황(`#E67E22`)**: Primary CTA, 활성 상태, 점심 적합도 강조, 지도 핀 등 행동 유도 지점에 10% 이하로 절제.
- **다크 모드(`html[data-theme="dark"]`)**:
  - 순수 검정(`#000000`) 대신 따뜻한 차콜 캔버스(`#181715`) → 카드(`#22201D`) → 모달/시트(`#2B2824`) 순으로 명도를 미세하게 올려 깊이(elevation)를 표현한다.
  - 다크 모드에서도 Primary 버튼(`#F7B038`) 위 텍스트는 반드시 어두운 `#222222`를 유지한다.
  - 다크 배경 위 강조 텍스트/링크/포커스 링은 밝기를 높인 `--bj-text-accent` (`#F59B42`, 대비 ≥ 4.5:1)를 사용한다.
  - 컴포넌트는 항상 `--bj-bg-*`, `--bj-text-*`, `--bj-border-*` 역할 토큰을 참조해 라이트/다크 전환이 자동으로 동작하게 한다.

---

## 4. Typography & Numeric Rules

### 4.1 폰트 역할 분리
1. **브랜드 · UI 공통 (`--bj-font-logo`, `--bj-font-ui`: `SchoolSafeMicrocosm`)**
   - 상단 워드마크를 포함한 모든 헤딩, 카드, 본문, 입력창, 버튼, 표, 배지에 적용한다.
   - 기본 본문은 `15px / 400 / line-height 1.50` (`body-2`)을 표준으로 한다.

### 4.2 숫자 및 단위 표기 (Tabular Figures)
토스 디자인 시스템의 숫자 분리 원칙을 밥잘알의 가격·거리·점수·인원 데이터에 그대로 적용한다.
- **고정폭 숫자 (`font-variant-numeric: tabular-nums`) 필수 적용 대상**:
  - 가격: `9,000원`, `12,500원` (세 자리 콤마, `원`과 공백 없이 붙여쓰기)
  - 거리: `420m`, `1,000m` (1km 이내는 미터 단위 정수 표기 권장)
  - 점심 적합도: `82점` (0~100 정수)
  - 리뷰 수 / 수용 인원: `리뷰 8`, `최대 4인`
- **비례폭 숫자 (`proportional-nums`)**: 문장 중간에 들어가는 일반 산문(예: "3분 만에 결정하는 점심").

---

## 5. Layout, Spacing, Radius & Motion

### 5.1 Spacing (4px 베이스 · 8px 리듬)
- **화면 좌우 외곽 패딩**: 모바일 `16px` (`--bj-space-4`), 태블릿/데스크톱 `24px` (`--bj-space-6`).
- **섹션 간 간격**: `24px` ~ `32px` (`--bj-space-6` ~ `--bj-space-8`).
- **리스트 카드/행 간격**: `12px` ~ `16px` (`--bj-space-3` ~ `--bj-space-4`).
- **밀접 결합 요소(라벨 + 입력창, 타이틀 + 메타)**: `4px` ~ `8px` (`--bj-space-1` ~ `--bj-space-2`).

### 5.2 Shapes, Borders & Elevation
- **평면 우선**: 기본 카드는 그림자 대신 `1px solid var(--bj-border-default)` 헤어라인 보더 또는 `--bj-bg-surface` 배경으로 구분한다. 2px 장식용 보더나 왼쪽 컬러 바(left-rail accent) 카드는 사용하지 않는다.
- **버튼 라운드-사이즈 페어링**: XL(56px)→`16px`, L(48px)→`14px`, M(40px)→`12px`, S(32px)→`10px`.
- **카드·입력창 표준 라운드**: `12px` (`--bj-radius-m`) ~ `16px` (`--bj-radius-xl`).
- **필터 칩·캡슐 배지**: `999px` (`--bj-radius-full`).
- **그림자 예외**: `shadow-1`(메뉴·세그먼트), `shadow-2`(지도 핀 팝오버·툴팁), `shadow-3`(다이얼로그), `shadow-sheet`(바텀시트), `shadow-toast`(토스트) 등 떠 있는 표면에만 허용한다.
- **그라디언트 금지 원칙**: Chrome 영역에 그라디언트를 쓰지 않는다. 유일한 예외는 모바일 `BottomCTA` 상단의 `white → transparent` 보호 그라디언트(`24~32px`)다.

### 5.3 Motion & Loading
- 모든 전환은 `120ms` (`--bj-dur-fast`, 버튼 누름), `200ms` (`--bj-dur-base`, 호버·토글·칩 선택), `320ms` (`--bj-dur-slow`, 바텀시트·다이얼로그) 이내로 제한한다.
- 바운스 오버슈트, 320ms 초과 페이드, 패럴랙스를 금지한다.
- **로딩 상태**: 과도한 스켈레톤 쉬머 대신 3-dot 로더(`--bj-amber-500` / `--bj-orange-500`) 또는 간결한 정적 플레이스홀더를 사용한다.
- **Pressed / Disabled 상태**:
  - Pressed: resting 배경 위에 `--bj-press-overlay`를 얹거나 hover 단계 색(`amber-600`)으로 전환한다. Inner shadow는 사용하지 않는다.
  - Disabled: 컴포넌트 전체에 `opacity: var(--bj-disabled-opacity)` (`0.30`)를 적용한다.

### 5.4 Iconography (Google Material Symbols Rounded — 오픈소스 Apache-2.0)
- **Google Material Symbols Rounded**를 팀 표준 아이콘 세트로 사용한다 (`index.html`에 Google Fonts CDN `<link>` 로드).
- 기본 상태는 `FILL: 0` (아웃라인), 활성 탭바 아이콘·찜 완료 하트·채워진 별점만 `.material-symbols-rounded--filled` (`FILL: 1`)를 사용한다.
- 아이콘은 항상 `currentColor`를 상속한다. 사이즈는 `16 / 20 / 24px` (`--sm`, `--md`, `--lg`) 3단으로 통일한다.
- 사용 예시: `<span className="material-symbols-rounded" aria-hidden="true">search</span>`, 찜 활성: `<span className="material-symbols-rounded material-symbols-rounded--filled" aria-hidden="true">favorite</span>`.
- 텍스트 인라인에 OS 기본 이모지를 문장부호처럼 남발하지 않는다.

---

## 6. Core Components (TDS 문법 × 밥잘알 도메인 계약)

> 아래 컴포넌트의 props·동작은 `밥잘알_프론트엔드_개발가이드.md` 및 `통합설계계약서 v2.1`과 일치한다. 공통 컴포넌트(`Header`, `BottomNav`, `SearchBar`, `Button`, `EmptyState`, `ErrorState`)는 각 페이지에서 복제하지 않고 `src/components/common/`에서 import한다.

### 6.1 `Button` & `BottomCTA`
| 사이즈 | 높이 | 라운드 | 폰트 |
|---|---|---|---|
| XL | `56px` | `--bj-radius-xl` (16px) | `17px / 700` |
| L | `48px` | `--bj-radius-l` (14px) | `17px / 700` |
| M | `40px` | `--bj-radius-m` (12px) | `15px / 600` |
| S | `32px` | `10px` | `13px / 600` |

- **Variants**:
  - `primary`: `--bj-fill-primary` (`#F5A623`) + `--bj-text-on-primary` (`#222222`). 화면당 1개 핵심 액션.
  - `secondary`: `--bj-fill-secondary` (`#F5F3F0`) + `--bj-text-primary` (`#222222`). 보조 액션.
  - `danger`: `--bj-red-500` (`#E5484D`) + `--bj-white`. 삭제·파괴적 액션 전용.
  - `ghost`: 투명 배경 + `--bj-text-accent` (`#C9640E`) 또는 `--bj-text-secondary`. 보더 없음.
- **`BottomCTA`**: 모바일 최하단 고정 `56px` 버튼(좌우 `16px` 패딩, 상단 `28px` `white → transparent` 보호 그라디언트, `env(safe-area-inset-bottom)` 대응). 버튼 라벨은 일어날 일을 직접 말한다(예: `1km 맛집 보기`, `2개 식당 비교하기`, `후기 등록하기`).

### 6.2 `Header` & `BottomNav` (파트 2 소유)
- **`Header` (`TopBar`)**: 높이 `56px`, 배경 `--bj-white`, 하단 `1px solid var(--bj-border-default)`. 좌측에 `SchoolSafeMicrocosm` 로고(`밥잘알`), 우측에 현재 설정된 회사 위치 칩 및 마이페이지 진입 버튼을 둔다. 검색창은 헤더 안에 넣지 않고, 랜딩 화면에서 헤더 바로 아래 히어로 영역에 Primary CTA와 함께 배치한다.
- **`BottomNav`**: 모바일(`≤ 767px`) 하단 고정, 높이 `60px` + safe-area, 4개 내외 핵심 탭(`지도`, `맛집`, `비교`, `커뮤니티`, `마이`). 활성 탭은 `--bj-orange-600` 텍스트 + 채워진/강조 아이콘, 비활성은 `--bj-grey-500`.

### 6.3 `SearchBar` & `TextField`
- 높이 `48px`, 라운드 `--bj-radius-m` (`12px`), resting 배경 `--bj-grey-100`, 보더 `1px solid var(--bj-border-default)`.
- **Focus 상태**: 배경 `--bj-white`, 보더 `1.5px solid var(--bj-border-focus)` (`#E67E22`), `box-shadow: 0 0 0 3px rgba(230, 126, 34, 0.16)`.
- **Error 상태**: 보더 `1.5px solid var(--bj-red-500)` + 하단 `13px` `--bj-red-500` 헬퍼 문구.
- 모든 입력창에는 명시적 `<label>` 또는 `aria-label`을 제공한다.

### 6.4 `FilterPanel` & `Chip`
- 필터 칩 높이 `34px` (터치 영역 보장을 위해 필요 시 수직 패딩으로 44px hit-area 확보), 라운드 `--bj-radius-full` (`999px`).
- **Resting**: 흰 배경 + `1px solid var(--bj-border-default)` + `--bj-grey-800` 텍스트.
- **Active (선택됨)**: `--bj-grey-900` 배경 + `--bj-white` 텍스트 (강한 선택) 또는 `--bj-orange-50` 배경 + `1px solid var(--bj-orange-500)` + `--bj-orange-600` 텍스트 (브랜드 필터).
- **필터 결합 규칙**: 음식 종류(`categories`) 복수 선택은 **OR**, 서로 다른 조건(가격·인원·혼밥·룸·단체예약)은 **AND**. 변경 시 URL 쿼리스트링에 즉시 동기화한다. 초기화 버튼(`필터 초기화`)을 항상 제공한다.

### 6.5 `RestaurantCard`
목록 화면(`/restaurants`)의 핵심 단위. 클릭 시 `/restaurants/:id`로 이동한다.
- 컨테이너: `--bj-white` 배경, `1px solid var(--bj-border-default)`, `--bj-radius-xl` (`16px`), 패딩 `16px`. 호버 시 `--bj-bg-surface` (`#FFF7ED`) 또는 `--bj-border-brand`로 부드럽게 강조.
- 정보 위계(상→하):
  1. **상단 행**: 식당명(`title-1`, 18/700) + 음식 카테고리 캡션 + 우측 `RatingBadge` 및 찜(`Heart`, `44×44px` hit-area) 버튼.
  2. **핵심 메타 행 (`tabular-nums`)**: 거리(`420m`) · 대표 메뉴 가격(`9,000원`, `null`이면 `가격 미확인`) · 최대 좌석(`최대 4인`).
  3. **조건 배지 행**: `혼밥 가능`, `룸 있음`, `단체예약` 등 참(`true`)인 조건을 `--bj-radius-s` (`8px`) 배지로 표시. `null` 필드는 상세 화면에서 `미확인`으로 명시.
  4. **비교 선택 체크박스** (비교 모드/목록 내 최대 3개 선택 시 하단 비교 플로팅 바 노출).

### 6.6 `RatingBadge` (점심 적합도)
- 산출식(잠정): `round(20 × (0.4×가성비 + 0.3×맛 + 0.2×편의 + 0.1×인원적합))` (0~100점).
- **정상 (`reviewCount >= 3`)**: `--bj-amber-100` 배경 + `--bj-orange-600` 볼드 텍스트 (`점심 적합도 82점`) + 표본 수(`리뷰 8`).
- **평가 부족 (`reviewCount < 3` 또는 `score === null`)**: `--bj-grey-100` 배경 + `--bj-grey-600` 텍스트 (`평가 부족`). 점수 숫자를 0점 등으로 임의 표시하지 않는다.

### 6.7 `DemoBadge` / `DemoBanner` (필수 신뢰 표시)
- `isDemo: true`인 식당·리뷰·사전예약·모의 지도 화면에는 반드시 `--bj-blue-50` 배경 + `--bj-blue-500` 텍스트의 작은 배지(`시연용 가상 데이터`) 또는 상단 슬림 안내 바를 노출한다.
- 데모 로그인 화면에서도 "시연용 데모 로그인이에요" 문구로 실제 인증과 구분한다.

### 6.8 `RestaurantCompare` (2~3개 비교 테이블)
- `/compare`에서 2~3개 식당의 **가격·거리·점심 적합도·혼밥·최대 좌석·룸·단체예약**을 같은 행/열 기준으로 나란히 비교한다.
- 수치 셀은 `tabular-nums` 우측 또는 중앙 정렬, 가장 유리한 항목(최저가·최단거리·최고점)은 `--bj-amber-50` 셀 배경 + `--bj-orange-600` 볼드로 미세 강조한다.

### 6.9 `MapPin` & 1km 반경 표시
- 회사 위치 마커: `--bj-grey-900` 원형 + 흰 빌딩 아이콘.
- 반경 1km 원: `stroke: #2E7CF6`, `fill: rgba(46, 124, 246, 0.08)`.
- 식당 핀: 기본 `--bj-white` 배경 + `1.5px solid var(--bj-orange-500)` 캡슐(가격 또는 이름 요약), 선택 시 `--bj-amber-500` 배경 + `--bj-grey-900` 텍스트 + `--bj-shadow-2`. 클릭 시 동일한 `/restaurants/:id`로 이동한다.

### 6.10 `EmptyState`, `ErrorState`, `BottomSheet`, `Dialog`, `Toast`, `Menu`
- **`EmptyState`**: 검색 결과 0건 시 중앙 정렬. 간결한 아이콘 + 해요체 안내(`조건에 맞는 식당이 아직 없어요`) + 보조 문구(`필터를 조금 넓혀서 다시 찾아볼까요?` 대신 `필터를 초기화하면 주변 식당을 다시 볼 수 있어요.`) + `필터 초기화` 버튼.
- **`ErrorState` (Navigating Error)**: 사용자를 막아 세우지 않고 다음 행동을 제시한다(예: `식당 정보를 불러오지 못했어요` + `다시 시도하기` 버튼).
- **`BottomSheet`**: 모바일에서 필터 상세·정렬·지도 핀 요약의 1차 컨테이너. 상단 라운드 `--bj-radius-2xl` (`20px`), `--bj-shadow-sheet`, `--bj-bg-overlay` 스크림.
- **`Dialog`**: 파괴적 확인(리뷰 삭제 등)에 사용. 라운드 `20px`, 패딩 `24px`, `--bj-shadow-3`, 48px 버튼 2개.
- **`Toast`**: `--bj-grey-900` 배경 + `--bj-white` 텍스트, 라운드 `14px`, `--bj-shadow-toast`. 성공 시 `--bj-green-500` 체크 아이콘 동반(예: `찜 목록에 담았어요`, `후기가 등록되었어요`).
- **`Menu`**: 정렬(`거리순`, `가격 낮은순`, `점심 적합도순`)처럼 선택지가 짧으면 하단 시트 대신 트리거 바로 아래에 `--bj-shadow-1` 팝오버 메뉴로 펼친다.

---

## 7. Responsive Behavior & Accessibility

### 7.1 Breakpoints (검증 기준: 360px / 768px / 1280px)
| 구간 | 폭 | 레이아웃 전략 |
|---|---|---|
| Mobile | `≤ 767px` (360px 기준) | 단일 컬럼(1열 카드), `BottomNav` + `BottomCTA`, 필터/정렬은 `BottomSheet` 우선 |
| Tablet | `768px – 1279px` (768px 기준) | 상단 `Header` + 2열 카드 그리드 또는 단일 컬럼, 가로 스크롤 없음 |
| Desktop | `≥ 1280px` (1280px 기준) | 최대 너비 `1200px` 컨테이너, `/map`·`/restaurants`는 **좌측 목록 + 우측 지도 분할 배치** 권장 |

### 7.2 접근성(A11y) 필수 체크
- 모든 인터랙티브 요소(버튼, 찜 아이콘, 탭, 닫기 버튼)는 **최소 `44×44px`** 터치/클릭 영역을 보장한다.
- 키보드 포커스 시 `:focus-visible`에 `2px solid var(--bj-orange-500)` + `2px` offset 아웃라인을 표시한다(`outline: none` 단독 제거 금지).
- 모든 이미지에 의미 있는 `alt` 속성을 부여하고, 장식용 아이콘은 `aria-hidden="true"`를 지정한다.
- 360px / 768px / 1280px 전 구간에서 텍스트 잘림과 의도치 않은 가로 스크롤이 없어야 한다.

---

## 8. Copywriting & Microcopy Standard

- **어조**: 담백하고 실용적인 **해요체** (`~요`).
- **버튼 라벨**: 추상적 표현(`확인`, `클릭`, `여기를 눌러주세요`) 대신 결과를 직접 쓴다(`1km 맛집 찾기`, `후기 쓰기`, `비교하기`, `필터 초기화`).
- **도메인 표준 문구**:
  - 시연 데이터: `시연용 가상 데이터`
  - 모의 지도: `시연용 모의 지도예요`
  - 평가 부족: `평가 부족 (리뷰 3건 미만)`
  - 정보 누락(`null`): `가격 미확인`, `거리 미확인`, `정보 미확인`
  - 비로그인 리뷰 진입: `후기를 쓰려면 먼저 로그인해야 해요` → `로그인하기`
  - 404 페이지: `찾으시는 페이지를 찾을 수 없어요` → `홈으로 돌아가기`

---

## 9. Do's and Don'ts (AI 코드 생성 자가 검수)

**Do**
- `src/styles/tokens.css`의 `--bj-*` 변수만 사용하고, Primary 버튼(`#F5A623`) 위 텍스트는 반드시 `#222222`를 쓴다.
- `SchoolSafeMicrocosm`을 로고(`밥잘알`)와 나머지 모든 UI 텍스트에 적용한다.
- 가격(`9,000원`), 거리(`420m`), 점수(`82점`)에 `tabular-nums`를 적용한다.
- 검색 → 필터 → 상세 → 뒤로 가기 시 URL 쿼리 파라미터로 조건을 유지한다.
- `isDemo` 데이터, 모의 지도, 데모 로그인, 가상 사전예약, 미발송 알림 설정은 모두 시연용임을 명시한다.
- 데이터 호출은 `src/services/` 계층을 통하고, `restaurantId` / `userId` UUID 계약을 임의로 바꾸지 않는다.

**Don't**
- `#F5A623` 배경 위에 흰색 텍스트를 올려 대비를 망가뜨리지 않는다.
- 토스 금융 도메인(송금·계좌·토스 블루 `#3182F6` 메인 CTA·앱인토스 내비)을 그대로 가져오지 않는다.
- MVP 제외 기능(AI 추천, 결제, 실제 예약 중개)을 임의로 화면에 추가하지 않는다.
- 2px 장식용 보더, 컬러 left-rail 카드, 과도한 그라디언트, 320ms 초과 애니메이션(예외: `/games` 룰렛 회전은 최대 2초, 움직임 줄이기 설정이면 생략), skeleton shimmer를 사용하지 않는다.
- 격식체(`~합니다`), 단정형(`~다`), 마케팅 과장(`최고의`, `혁신적인`), 인라인 이모지 남발을 카피에 쓰지 않는다.
- 다른 파트가 소유한 공통 컴포넌트(`Header`, `BottomNav`, `SearchBar`)를 페이지 내부에 중복 구현하지 않는다.

---

## 10. Route & Component Ownership Map (빠른 참조)

| 경로 | 파트 | 핵심 UI 패턴 |
|---|---|---|
| `/` | 3 | 랜딩 A/B (`SchoolSafeMicrocosm` 히어로 + 검색 진입 + 베스트 리뷰어 배너 + 가상 사전예약 폼) |
| `/location`, `/map` | 4 | 회사 위치 선택, 1km 원 + `MapPin` (모의 지도 시 배지 명시) |
| `/restaurants`, `/compare` | 5 | `FilterPanel` + `RestaurantCard` 목록 + 2~3개 `RestaurantCompare` |
| `/restaurants/:id` | 6 | 식당 상세 + 메뉴 + 편의시설(`null`→미확인) + `RatingBadge` + 후기 + 찜 |
| `/login`, `/reviews/new`, `/reviews/:id/edit` | 7 | `LoginGate`, 데모 로그인, `ReviewForm`, `RatingStars` |
| `/my`, `/my/notifications` | 8 | 내 후기·찜 목록, 밥 한 공기, 출석 달력, 활동 로그, 점심 알림 설정(데모 명시) |
| `/games` | 미정 | 점심 미니게임(룰렛·밸런스게임), 결과 식당 → 상세 |
| `/community`, `/community/new` | 미정 | 핫 토픽 투표 + 글 목록(작성자 등급), 글쓰기(시연용·브라우저 저장 안내) |
| `*` | 1 | 404 안내 + 홈 복귀 CTA |

---

## 11. Prompt Caching & 바이브 코딩 활용 가이드

팀원들이 AI(Cursor, Claude, Antigravity 등)로 바이브 코딩할 때 **프롬프트 캐시 적중률**을 극대화하려면 아래 순서를 지킨다.

1. **항상 첫 번째 컨텍스트로 고정 첨부**: `skill.md`와 `docs/frontend/design/` 문서(`DESIGN.md`, `STYLE_GUIDE.md`, `UI_GUIDELINES.md`, `UX_PRINCIPLES.md`, `bapjallal.md`)를 시스템 지시 또는 첫 번째 첨부 파일로 두고, 그 뒤에 `docs/밥잘알_AI공동개발_통합설계계약서_v2.md`와 본인 파트 작업 프롬프트를 배치한다.
2. **상단 수정 금지**: 작업 중 임시 메모나 파트별 요구사항을 `bapjallal.md` 상단에 끼워 넣지 않는다. 상단 텍스트가 1바이트라도 바뀌면 프리픽스 캐시가 무효화된다.
3. **권장 파트별 프롬프트 템플릿 (복사해 사용)**:

```text
[고정 컨텍스트] skill.md, docs/frontend/design/ (DESIGN.md, STYLE_GUIDE.md, UI_GUIDELINES.md, UX_PRINCIPLES.md, bapjallal.md), docs/frontend/밥잘알_프론트엔드_개발가이드.md, docs/밥잘알_AI공동개발_통합설계계약서_v2.md

너는 Team 4 밥잘알 프로젝트의 [파트 번호] 담당 프론트엔드 개발자다.
내 담당 화면: [경로 및 화면명]
1) 작업 시작 전 현재 에이전트에 Figma MCP가 연결되어 있는지 확인하고, 미설치 시 Figma MCP를 다운로드·실행(또는 플러그인 설치 안내)한 뒤 UI/UX 작업을 진행해라. (단, 원본 Figma 파일은 절대 직접 수정하지 말고 반드시 본인 계정으로 복제/새 파일 복사 후 사본에서만 작업해라.)
2) docs/frontend/design/ 문서(DESIGN.md, STYLE_GUIDE.md, UI_GUIDELINES.md, UX_PRINCIPLES.md, bapjallal.md)의 웹폰트(SchoolSafeMicrocosm), Google Material Symbols Rounded 아이콘, 브랜드 토큰(--bj-*, 라이트/다크 모드), 대비 규칙(#F5A623 위 #222222), 해요체 카피, 반응형(360/768/1280px)을 그대로 준수해라.
3) 통합설계계약서 v2.1의 JSON 키, API 경로, 라우트, UUID ID 타입을 임의 변경하지 마라.
4) 공통 컴포넌트(Header, BottomNav, SearchBar 등)를 중복 구현하지 말고 src/components/common/을 재사용해라.
5) 변경 파일 목록, 구현 코드, 테스트 체크리스트 순서로 답변해라.
```

---

## 12. Figma MCP 설치·실행 필수 지침 (UI/UX 에이전트 공통)

> **에이전트 자동 실행 규칙**: 본 문서를 읽고 밥잘알의 UI/UX 시안 제작, 디자인 검토, 또는 디자인→코드 구현을 수행하는 **현재 이용 중인 AI 에이전트(Antigravity, Cursor, Claude Code, Codex 등)는 반드시 Figma MCP(Model Context Protocol)를 다운로드·설치 및 실행하여 연결한 상태로 작업**한다.

### 12.1 에이전트 사전 확인 절차
1. 현재 세션에 Figma MCP 도구가 활성화되어 있는지 먼저 확인한다.
2. Figma MCP가 설치·연결되어 있지 않다면, 아래 에이전트 환경별 방법에 따라 **Figma MCP를 즉시 설치·실행(또는 사용자에게 원클릭 플러그인 설치·인증 안내)**한다.
3. 연결이 완료되면 Figma 캔버스·컴포넌트·변수(Variables)를 본 문서(`docs/bapjallal.md`)의 디자인 토큰(`--bj-*`), 폰트(`SchoolSafeMicrocosm`), 아이콘(`Material Symbols Rounded`), 대비 규칙(`#F5A623` 위 `#222222`), 해요체 카피와 일치시켜 작업한다.

### 12.2 에이전트 환경별 Figma MCP 설치 및 실행 방법
- **Antigravity**: Agent Marketplace에서 공식 **Figma 플러그인**(`antigravity-plugins-partners/plugin/figma`)을 설치하고 Figma 계정으로 로그인(OAuth)해 MCP 서버를 활성화한다.
- **Cursor / Claude Code / VS Code 등 MCP 지원 에이전트**:
  - **공식 원격 MCP 서버 (권장)**: `https://mcp.figma.com/mcp` (Streamable HTTP, Figma OAuth 로그인)
  - **공식 로컬 MCP 서버 (Figma 데스크톱 앱 사용 시)**: Figma Desktop 앱 실행 → Preferences/Dev Mode에서 `Enable local MCP server` 활성화 → `http://127.0.0.1:3845/mcp` 연결
  - **npx 기반 로컬 실행 (API Key 방식)**: `npx -y figma-developer-mcp --figma-api-key=<FIGMA_API_KEY> --stdio`

### 12.3 원본 Figma 파일 보존 및 사본 작업 절대 규칙
- **원본 파일 직접 수정 금지**: 팀 공식 원본 Figma 파일(`https://www.figma.com/design/xZgsQadej1tS3FyzwgYik3`)은 디자인 기준서(Single Source of Truth)로 **원본 보존**해야 한다. AI 에이전트는 원본 파일에 직접 쓰기(`use_figma` 수정·삭제·페이지 추가 등)를 절대 수행하지 않는다.
- **반드시 각자 계정으로 복제 후 작업**: UI/UX 시안 수정이나 새 화면 작업이 필요한 경우, 팀원(또는 에이전트)은 먼저 원본 파일을 **본인 Figma 계정(Drafts)으로 복제(Duplicate to your drafts)**하거나 **본인 계정의 새 Figma 파일/새 페이지로 복사**한 뒤, 해당 사본 파일 키(`fileKey`)에서만 작업한다.
- **에이전트 검증 의무**: 사용자가 원본 파일 URL(`xZgsQadej1tS3FyzwgYik3`)을 주며 수정·생성을 요청하더라도, 에이전트는 원본을 직접 덮어쓰지 말고 **원본에서 읽기(참조)만 수행한 뒤 본인 계정의 새 파일(또는 복제본)을 생성해 작업**해야 한다.

### 12.4 UI/UX 작업 시 주의사항
- Figma에서 생성하거나 불러온 컴포넌트라도 최종 코드 반영 시에는 `src/styles/tokens.css`의 `--bj-*` 변수만 사용하고 임의의 HEX 하드코딩을 금지한다.
- 토큰·공통 컴포넌트(`Header`, `BottomNav`, `SearchBar`, `Button`, `EmptyState`, `ErrorState`) 수정이 필요한 경우, `skill.md` 3번 규칙에 따라 임의 수정하지 않고 담당 파트에 계약 변경 제안으로 공유한다.

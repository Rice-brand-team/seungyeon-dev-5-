---
doc_id: bapjallal-style-guide
doc_role: component-style-and-css-conventions
version: "1.0.0"
lang: ko
cache_policy: static-prefix-first
source_of_truth: docs/frontend/design/bapjallal.md
---
<!-- AI Prompt Cache Prefix: 이 블록과 아래 문서 원문은 정적 스타일·코드 컨벤션 프리픽스입니다. 상단을 수정하지 말고 파트별 임시 지시는 프롬프트 뒤에 추가하세요. -->

# STYLE_GUIDE.md — 밥잘알 컴포넌트 스타일 & CSS/코드 컨벤션

> **AI 에이전트용 스타일·코드 구현 규칙서**
> 모든 컴포넌트는 **TypeScript(`.tsx`/`.ts`) + CSS Modules(`.module.css`) + 전역 `src/styles/tokens.css`**로 구현한다.

---

## 1. CSS 토큰 사용 규칙 (HEX 하드코딩 금지)

1. `src/styles/tokens.css`에 선언된 `var(--bj-*)` 역할 토큰만 사용한다.
2. 라이트/다크 자동 전환을 위해 원시 색상(`--bj-grey-900`)보다 **역할 토큰(`--bj-text-primary`, `--bj-bg-canvas`, `--bj-border-default`)**을 우선 참조한다.
3. 인라인 `style={{ color: '#F5A623' }}` 같은 하드코딩은 금지한다.

### Figma Variables ↔ CSS 토큰 매핑
| Figma Variable | CSS Custom Property | 용도 |
|---|---|---|
| `bg/canvas`, `bg/surface`, `bg/subtle` | `var(--bj-bg-canvas)`, `var(--bj-bg-surface)`, `var(--bj-bg-subtle)` | 배경 계층 |
| `text/primary`, `text/secondary`, `text/accent` | `var(--bj-text-primary)`, `var(--bj-text-secondary)`, `var(--bj-text-accent)` | 텍스트 위계 |
| `fill/primary`, `fill/secondary` | `var(--bj-fill-primary)`, `var(--bj-fill-secondary)` | 버튼 채움 |
| `border/default`, `border/focus`, `border/brand` | `var(--bj-border-default)`, `var(--bj-border-focus)`, `var(--bj-border-brand)` | 1px 보더·포커스 |
| `space/1` ~ `space/16` | `var(--bj-space-1)` ~ `var(--bj-space-16)` | 4px 베이스 간격 |
| `radius/xs` ~ `radius/full` | `var(--bj-radius-xs)` ~ `var(--bj-radius-full)` | 컴포넌트 라운드 |

---

## 2. 컴포넌트 스타일 규격

### 2.1 타이포그래피
- UI와 로고는 `SchoolSafeMicrocosm` 폰트 패밀리를 우선 사용하고, 기존 한글 폰트를 폴백으로 둔다.
- 굵기는 `100`부터 `900`까지 등록된 정적 웹폰트 웨이트를 사용한다.

### 2.2 `Button` 사이즈-라운드 페어링
| Size | Height | Border Radius | Typography | Padding X |
|---|---|---|---|---|
| `XL` | `56px` | `var(--bj-radius-xl)` (`16px`) | `17px / 700` | `24px` |
| `L` | `48px` | `var(--bj-radius-l)` (`14px`) | `17px / 700` | `20px` |
| `M` | `40px` | `var(--bj-radius-m)` (`12px`) | `15px / 600` | `16px` |
| `S` | `32px` | `10px` | `13px / 600` | `12px` |

- **Variants**: `primary`(`--bj-fill-primary` + `--bj-text-on-primary`), `secondary`(`--bj-fill-secondary` + `--bj-text-primary`), `danger`(`--bj-red-500` + `--bj-white`), `ghost`(투명 + `--bj-text-accent`).

### 2.3 인터랙션 상태 규칙
| 상태 | 스타일 규칙 | 금지 |
|---|---|---|
| **Hover** | Primary → `--bj-fill-primary-hover`, Card → `--bj-bg-surface` 또는 `--bj-border-brand` | 320ms 초과 애니메이션 |
| **Pressed** | `--bj-press-overlay` 틴트 또는 hover 단계 색 전환 (`120ms`) | Inner shadow, 바운스 |
| **Focus** | `:focus-visible { outline: 2px solid var(--bj-orange-500); outline-offset: 2px; }` | `outline: none` 단독 제거 |
| **Input Focus** | 배경 `--bj-bg-canvas`, 보더 `1.5px solid var(--bj-border-focus)`, 링 `rgba(230,126,34,0.16)` | — |
| **Input Error** | 보더 `1.5px solid var(--bj-red-500)` + 하단 `13px` `--bj-red-500` 헬퍼 문구 | — |
| **Disabled** | `opacity: var(--bj-disabled-opacity)` (`0.30`), `cursor: not-allowed` | 개별 자식 색 임의 변경 |

### 2.4 카드 · 보더 · 그림자 규칙
- **기본 카드**: 그림자 없이 `1px solid var(--bj-border-default)` + `border-radius: var(--bj-radius-xl)` (`16px`).
- **그림자 허용 표면만 사용**: `Menu` (`--bj-shadow-1`), `MapPin`/팝오버 (`--bj-shadow-2`), `Dialog` (`--bj-shadow-3`), `BottomSheet` (`--bj-shadow-sheet`), `Toast` (`--bj-shadow-toast`).
- **배지 절제**: `RestaurantCard` 내 배지는 핵심 `RatingBadge` 1개로 절제하고, 편의 조건(`혼밥 가능 · 룸 있음 · 시연 데이터`)은 1px 구분선 아래 인라인 텍스트로 정돈한다.

---

## 3. 모션 & 로딩 규칙
- **이징**: `--bj-ease: cubic-bezier(0.22, 0.61, 0.36, 1)` / `--bj-ease-out: cubic-bezier(0.16, 1, 0.3, 1)`.
- **속도**: Fast `120ms` (버튼 눌림), Base `200ms` (호버·칩·토글), Slow `320ms` (시트·다이얼로그).
- **로딩**: 스켈레톤 쉬머 금지. 간결한 3-dot 로더(`--bj-amber-500`) 또는 정적 플레이스홀더 사용.

---

## 4. 코드 & 파일 네이밍 컨벤션
- **언어**: TypeScript (`.tsx`, `.ts`), CSS Modules (`ComponentName.module.css`).
- **네이밍**: 컴포넌트/파일 `PascalCase`, 변수/함수 `camelCase`, 상수 `UPPER_SNAKE_CASE`, 공용 문구 `src/constants/labels.ts`.
- **공통 컴포넌트 소유권**: `src/components/common/` (`Header`, `BottomNav`, `SearchBar`, `Button`, `EmptyState`, `ErrorState`)은 각 페이지에서 중복 구현하지 않고 반드시 import해 재사용한다.
- **데이터 분리**: 컴포넌트 내부에 식당 데이터를 직접 하드코딩하지 않고 `src/services/` 계층만 호출한다.

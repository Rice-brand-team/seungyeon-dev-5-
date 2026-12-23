---
doc_id: bapjallal-ui-guidelines
doc_role: layout-responsive-overlay-accessibility
version: "1.0.0"
lang: ko
cache_policy: static-prefix-first
source_of_truth: docs/frontend/design/bapjallal.md
---
<!-- AI Prompt Cache Prefix: 이 블록과 아래 문서 원문은 정적 UI 레이아웃·반응형·접근성 프리픽스입니다. 상단을 수정하지 말고 파트별 임시 지시는 프롬프트 뒤에 추가하세요. -->

# UI_GUIDELINES.md — 밥잘알 화면 배치 · 여백 · 반응형 · 접근성 가이드

> **AI 에이전트용 레이아웃 및 화면 구성 기준서**
> 모든 화면은 **360px / 768px / 1280px** 3개 뷰포트에서 텍스트 잘림과 가로 스크롤 없이 동작해야 한다.

---

## 1. 간격(Spacing) & 레이아웃 그리드

- **기본 리듬**: `4px` 베이스, `8px` 주 리듬 (`var(--bj-space-1)` ~ `var(--bj-space-16)`).
- **화면 좌우 외곽 패딩**: 모바일 `16px` (`--bj-space-4`), 태블릿/데스크톱 `24px` (`--bj-space-6`).
- **섹션 간 간격**: `24px ~ 32px` (`--bj-space-6` ~ `--bj-space-8`).
- **카드/리스트 행 간격**: `12px ~ 16px` (`--bj-space-3` ~ `--bj-space-4`).
- **밀접 결합 요소(라벨+입력창, 제목+메타)**: `4px ~ 8px` (`--bj-space-1` ~ `--bj-space-2`).

### 반응형 브레이크포인트
| 구간 | 기준 폭 | 레이아웃 규칙 |
|---|---|---|
| **Mobile** | `≤ 767px` (`360px` 검증) | 단일 컬럼(1열 카드), 하단 고정 `BottomNav`(60px) + 필요 시 `BottomCTA`(56px), 필터는 `BottomSheet` |
| **Tablet** | `768px – 1279px` (`768px` 검증) | 상단 `Header` + 2열 카드 그리드 또는 단일 컬럼, 가로 스크롤 금지 |
| **Desktop** | `≥ 1280px` (`1280px` 검증) | 최대 너비 `1200px` 중앙 컨테이너, `/map`·`/restaurants`는 **좌측 목록 + 우측 지도 분할 배치** 권장 |

---

## 2. 라우트별 화면 배치 기준 (전체 14개 화면)

| 경로 | 파트 | 핵심 레이아웃 구성 |
|---|---|---|
| `/` · `/?variant=B` | 3 | **Landing A/B**: `Header` → 버전 선택 → 히어로 문구와 `SearchBar` → `1km 맛집 바로 보기` (`/location`) → 3가지 장점 → 베스트 리뷰어 배너(최대 3명) → 이메일 사전예약 폼. A는 `점심`을 노란색으로 강조하고 크림색 좌우 분할, B는 어두운 중앙 정렬 히어로로 구성한다. |
| `/location` | 4 | OpenStreetMap 장소 검색창(`TextField`) + 추천 회사/역 선택 카드 리스트(선택 시 `#FFF7ED` + 체크) + 하단 CTA |
| `/map` | 4 | NAVER 지도 SDK(`VITE_NAVER_MAP_KEY_ID`) 또는 OpenStreetMap/모의 지도 + 1km 반경 원(`#2E7CF6` 8% 채움) + 회사 마커 + 가격 캡슐 `MapPin` + 하단 선택 식당 요약 + `BottomNav` |
| `/restaurants` | 5 | `SearchBar` + 필터 칩 행(음식 종류 OR · 조건 AND) + 총 개수/정렬(`거리순 ⌄`) + `RestaurantCard` 리스트 + 선택 시 하단 비교 플로팅 바(`#222222`) + `BottomNav` |
| `/compare` | 5 | 2~3개 식당 고정 열 비교 테이블(대표 가격·거리·점심 적합도·혼밥·최대 좌석·룸/예약). 최저가·최단거리·최고점은 `#FFF7ED` + `#C9640E` 강조 |
| `/restaurants/:id` | 6 | 뒤로 가기 `Header` + 식당명/`RatingBadge`/`DemoBadge` + 대표 메뉴 가격 리스트 + 1px 구분선 + 좌석·편의시설(`null`→`미확인`) + 후기 미리보기(`도움돼요` · 작성자 밥공기) + 하단 `후기 쓰기` CTA |
| `/login` | 7 | `시연용 데모 로그인이에요` 배지 + 안내 타이틀 + 데모 계정 카드 + `데모 계정으로 로그인하기` Primary CTA |
| `/reviews/new`, `/reviews/:id/edit` | 7 | 식당명 + 4개 항목 1~5점 별점(`가성비 40% · 맛 30% · 편의 20% · 인원적합 10%`) + 후기 입력창 + 익명 체크박스 + `후기 등록하기` CTA |
| `/my` | 8 | 데모 프로필(커뮤니티 등급) + 밥 한 공기 + 이번 달 출석 달력(`오늘 출석하기`) + 탭(`찜한 식당 | 내 후기 | 활동 로그`) + 찜 카드/내 후기 + 점심 알림 설정 진입 + 로그아웃 + `BottomNav` |
| `/my/notifications` | 8 | 브라우저 권한 요청 + 하루 1회 알림 ON/OFF + 시간 선택 + 권한 차단 시 허용 안내 + 저장 CTA. 예약 시 앱이 열린 상태여야 한다. |
| `/games` | 미정 | 룰렛/밸런스게임 선택 → 게임 → 결과 식당(이름·가격·거리) + `상세 보기` · `다시 하기`. 실제 장소에서는 밸런스게임 대신 룰렛 안내 |
| `/community` | 미정 | 시연용·브라우저 저장 안내 + 핫 토픽(선택 2개 → 투표 후 비율) + 글 목록(작성자 등급, 펼쳐 보기, 본인 글 삭제) + `등급 기준 보기` + `글쓰기` CTA + `BottomNav` |
| `/community/new` | 미정 | 제목(50자) + 내용(500자) + 익명 체크박스 + 개인정보 주의 안내 + `등록하기` CTA |
| `*` | 1 | `404` 중앙 정렬 + `찾으시는 페이지를 찾을 수 없어요` + `홈으로 돌아가기` Primary CTA |

---

## 3. 오버레이 선택 기준
- **`BottomSheet`**: 모바일 필터 상세, 지도 핀 요약 등 입력·선택 항목이 여러 개일 때 (`top-radius: 20px`).
- **`Menu` (팝오버)**: 정렬(`거리순`, `가격 낮은순`, `점심 적합도순`)처럼 선택지가 3~5개로 짧을 때 트리거 바로 아래 배치.
- **`Dialog`**: 본인 리뷰 삭제 같은 파괴적 액션 확인 전용 (`radius: 20px`, 48px 버튼 2개: 취소 / 삭제하기).
- **`Toast`**: 찜 추가·후기 등록 등 비차단 완료 피드백 (`#222222` 배경 + `#FFFFFF` 텍스트 + `#1F8A5B` 체크 아이콘).

---

## 4. 접근성 (A11y) 필수 체크리스트
- 모든 버튼·찜 아이콘·탭·닫기 버튼은 **최소 `44×44px`** 터치/클릭 영역 확보.
- 모든 입력창에 명시적 `<label>` 또는 `aria-label` 제공.
- 키보드 포커스 시 `:focus-visible` 오렌지 아웃라인(`2px solid var(--bj-orange-500)`) 유지.
- 모든 이미지에 의미 있는 `alt` 속성 부여, 장식 아이콘은 `aria-hidden="true"`.
- 가격·거리·점수·인원 수치에 `font-variant-numeric: tabular-nums` 적용.

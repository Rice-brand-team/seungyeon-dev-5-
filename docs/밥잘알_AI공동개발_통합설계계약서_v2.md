---
doc_id: bapjallal-integration-contract
doc_role: single-source-of-truth-contract
version: "2.1.0"
cache_policy: static-prefix-first
---
<!-- AI Prompt Cache Prefix: 이 블록과 아래 문서 원문은 정적 통합 설계 계약서입니다. 상단을 수정하지 말고 변동 작업 지시는 별도 프롬프트 뒤에 추가하세요. -->

# 밥잘알 | AI 공동개발 통합 설계 계약서
PRD + DB Schema + REST API Contract + UI/라우팅 + 협업 규칙 | Team 4 | ~~v2.0 제안안 | 2026.12.19~~ → v2.1 | 2026.12.23 (점심 미니게임, 후기 “도움돼요”, 밥 한 공기, 시연용 커뮤니티, 베스트 리뷰어, 출석체크, 활동 로그, 커뮤니티 등급 추가)

사용 목적: 팀원들이 각자 AI 바이브 코딩을 하더라도 동일한 엔터티, API 경로, 응답 구조, 화면 연결 규칙으로 코드를 생성하도록 하는 단일 기준 문서(Single Source of Truth). 기존 기획·설계·프론트엔드 가이드의 충돌 시 본 문서 v2.1을 우선한다. 기술 선택은 팀 확정 전 제안이다.
# 0. AI에게 가장 먼저 전달할 절대 규칙
이 문서의 DB 테이블명, JSON 필드명, REST 경로, 라우트 경로, ID 타입을 임의로 바꾸지 않는다. 변경이 필요하면 구현 전에 팀 합의를 요청한다.

식당·메뉴·리뷰·찜은 restaurantId(UUID 문자열)와 userId(UUID 문자열)를 공통 연결 키로 사용한다.

프론트엔드에서 데이터 직접 하드코딩 금지. src/services의 API 클라이언트만 호출한다. 개발 중에는 같은 계약을 구현한 mock adapter를 사용한다.

가상 데이터는 항상 “시연용 가상 데이터”로 표시한다. 데모 인증과 실제 인증을 혼동하지 않는다.

P0 검색·필터·목록·상세를 먼저 완성한다. P2 리뷰·알림은 그 다음에 통합한다.

노랑 #F5A623, 주황 #E67E22를 메인 컬러로 하고, 본문 #222222, 배경 #FFFFFF, 카드 #FFF7ED를 사용한다.
# 1. 제품 범위·사용자 흐름
목표: 직장인이 회사 기준 1km 이내 점심 식당을 음식 종류·가격·인원·혼밥·룸 조건으로 찾고 비교한다. 기본 흐름: 랜딩 → 위치 선택 → 지도/목록 → 필터/정렬 → 식당 상세 → (선택) 리뷰 작성/찜 → 마이페이지.

| 단계 | 구현 범위 | 제외/주의 |
| --- | --- | --- |
| P0 필수 | 프로젝트 기반·공통 UI·회사 위치·1km 검색·목록·필터·상세·404 | 외부 실데이터 연동 필수 아님 |
| P1 병행 | 지도 핀·2~3개 비교·랜딩 A/B·사전예약 데모·점심 적합도 | 가상 접수 명시 |
| P2 통합 | 로그인 데모·리뷰 CRUD·찜·마이페이지·알림 설정 | 실제 푸시 발송은 별도 프로젝트 |
| P2 병행 | 점심 미니게임: 룰렛·밸런스게임 (2026-12-23 추가) | 후기 기능과 별개로 진행 가능. 규칙은 PRD v1.1의 “점심 미니게임” |
| P2 통합 | 후기 “도움돼요”·밥 한 공기 (2026-12-23 추가) | ~~7번 파트의 후기 작성이 끝난 뒤~~ → 예시 후기로 먼저 만듦 (2026-12-23, 이유: 후기 작성 없이도 동작함). 규칙은 PRD v1.1 |
| P2 병행 | 커뮤니티: 핫 토픽·글·등급, 시연용 (2026-12-23 추가) | 내 브라우저에만 저장됨을 명시. ~~댓글·신고·등급 제외~~ → 댓글·신고 제외, 등급은 글 기능이 끝난 뒤 (2026-12-23, 이유: 팀 요청). 규칙은 PRD v1.1 |
| P2 통합 | 베스트 리뷰어·출석체크·활동 로그, 시연용 (2026-12-23 추가) | 익명 후기로 순위를 매기지 않음. 보상·포인트 없음. 규칙은 PRD v1.1 |
| 제외 | ~~룰렛·밸런스게임~~ → P2 병행으로 옮김 (2026-12-23), AI 추천·결제·실제 예약 중개 | 이번 범위에 추가하지 않음 |
# 2. 확정 제안 기술 아키텍처


| 레이어 | 기술/책임 | 계약 |
| --- | --- | --- |
| Frontend | React + Vite + JavaScript + React Router + CSS Modules | src/pages → src/services → HTTP client |
| Backend | Node.js + Express (제안) | /api/v1 REST JSON; 인증·검증·비즈니스 규칙 |
| DB | PostgreSQL 16 계열 (제안) | UUID PK, FK, CHECK, 인덱스, migration |
| ORM | Prisma (제안) | schema.prisma와 migration 버전 관리 |
| Demo | mock adapter + seed JSON | 실제 API와 동일한 응답 모양 |
| 인증 | P2: 데모 세션; 운영 전 실인증 재설계 | 클라이언트가 임의 userId로 권한 행사 금지 |
저장소 권장: apps/web (React), apps/api (Express), packages/contracts (OpenAPI/공통 enum·예시), db/migrations 및 db/seeds. Node/패키지 버전은 팀이 lockfile로 고정한다. 운영 환경의 DB 접속정보와 토큰은 .env에 보관하고 Git에 커밋하지 않는다.
# 3. DB 엔터티 및 관계
관계: companies 1:N restaurants(회사별 거리 계산은 동적이므로 식당과 직접 FK 없음); restaurants 1:N menus, ratings_summary 1:1, reviews 1:N, favorites 1:N; users 1:N reviews/favorites/notification_settings; restaurant_images는 P1 선택. 회사와 식당은 독립 좌표를 가진다.

| 테이블 | 필수 컬럼 (타입) | 제약/용도 |
| --- | --- | --- |
| companies | id UUID PK, name VARCHAR(100), region VARCHAR(100), lat NUMERIC(9,6), lng NUMERIC(9,6) | 회사 기준 좌표 |
| restaurants | id UUID PK, name VARCHAR(120), category VARCHAR(30), region VARCHAR(100), lat NUMERIC(9,6), lng NUMERIC(9,6), max_table_capacity INT NULL, solo_friendly BOOLEAN NULL, has_room BOOLEAN NULL, group_reservation BOOLEAN NULL, kids_policy VARCHAR(20) NULL, pet_policy VARCHAR(20) NULL, smoking_area BOOLEAN NULL, is_demo BOOLEAN DEFAULT TRUE, updated_at TIMESTAMPTZ | 좌석·시설 정보 미확인 허용 |
| menus | id UUID PK, restaurant_id UUID FK, name VARCHAR(100), price_krw INT NULL, is_representative BOOLEAN | 가격은 0 이상; 대표 메뉴 0~1개 권장 |
| ratings_summary | restaurant_id UUID PK/FK, value_score NUMERIC(2,1), taste_score NUMERIC(2,1), convenience_score NUMERIC(2,1), group_score NUMERIC(2,1), review_count INT | 점수 1~5; 표본 3 미만 평가 부족 |
| users | id UUID PK, display_name VARCHAR(40), auth_provider VARCHAR(20), created_at TIMESTAMPTZ | P2 데모 사용자 포함 |
| reviews | id UUID PK, restaurant_id UUID FK, user_id UUID FK, rating SMALLINT, content TEXT, is_anonymous BOOLEAN, created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ | rating 1~5; 작성자만 수정/삭제 |
| favorites | user_id UUID FK, restaurant_id UUID FK, created_at TIMESTAMPTZ | (user_id, restaurant_id) 복합 PK |
| notification_settings | user_id UUID PK/FK, enabled BOOLEAN, local_time TIME, timezone VARCHAR(50), last_sent_date DATE NULL | P2 설정; 실제 발송 미구현 |
| pre_registrations | id UUID PK, variant CHAR(1), contact_hash TEXT NULL, created_at TIMESTAMPTZ | P1 데모는 연락처 저장 금지 권장 |
| review_helpfuls (v2.1) | user_id UUID FK, review_id UUID FK, created_at TIMESTAMPTZ | (user_id, review_id) 복합 PK; 후기 삭제 시 함께 삭제; 본인 후기 불가 |
| community_posts (v2.1) | id UUID PK, user_id UUID FK, title VARCHAR(50), content VARCHAR(500), is_anonymous BOOLEAN, is_demo BOOLEAN DEFAULT TRUE, created_at TIMESTAMPTZ | 작성자만 삭제; 수정 없음 |
| hot_topics (v2.1) | id UUID PK, title VARCHAR(50), option_a VARCHAR(20), option_b VARCHAR(20), is_active BOOLEAN, is_demo BOOLEAN DEFAULT TRUE | 활성 주제 0~1개 |
| hot_topic_votes (v2.1) | user_id UUID FK, topic_id UUID FK, choice CHAR(1), updated_at TIMESTAMPTZ | (user_id, topic_id) 복합 PK; choice는 A 또는 B |
| attendances (v2.1) | user_id UUID FK, date DATE | (user_id, date) 복합 PK; 날짜는 Asia/Seoul 기준 |
거리 distanceM은 DB에 저장하지 않는다. 선택한 회사 좌표와 식당 좌표에서 계산해 API 응답에 추가한다. 식당 대표 가격 priceKRW도 대표 메뉴에서 계산해 응답에 포함한다. 위경도 범위와 가격·점수 CHECK 제약을 둔다.
# 4. SQL DDL 핵심 예시 (migration 출발점)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE companies (

 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

 name VARCHAR(100) NOT NULL, region VARCHAR(100) NOT NULL,

 lat NUMERIC(9,6) NOT NULL CHECK(lat BETWEEN -90 AND 90),

 lng NUMERIC(9,6) NOT NULL CHECK(lng BETWEEN -180 AND 180)

);

CREATE TABLE restaurants (

 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

 name VARCHAR(120) NOT NULL, category VARCHAR(30) NOT NULL,

 region VARCHAR(100) NOT NULL,

 lat NUMERIC(9,6) NOT NULL CHECK(lat BETWEEN -90 AND 90),

 lng NUMERIC(9,6) NOT NULL CHECK(lng BETWEEN -180 AND 180),

 max_table_capacity INT CHECK(max_table_capacity > 0),

 solo_friendly BOOLEAN, has_room BOOLEAN, group_reservation BOOLEAN,

 kids_policy VARCHAR(20), pet_policy VARCHAR(20), smoking_area BOOLEAN,

 is_demo BOOLEAN NOT NULL DEFAULT TRUE,

 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()

);

CREATE TABLE menus (

 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

 restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,

 name VARCHAR(100) NOT NULL,

 price_krw INT CHECK(price_krw >= 0),

 is_representative BOOLEAN NOT NULL DEFAULT FALSE

);

CREATE UNIQUE INDEX uq_representative_menu

 ON menus(restaurant_id) WHERE is_representative;

CREATE INDEX idx_restaurants_category ON restaurants(category);

CREATE INDEX idx_menus_restaurant ON menus(restaurant_id);

위 SQL은 핵심 3개 테이블의 실행 가능한 시작 예시다. 나머지 11개 테이블(v2.1에서 추가한 5개 포함)은 앞의 명세에 따라 동일 migration에 추가해야 한다. DB와 API에서 UUID 문자열 표기를 일치시킨다.
# 5. 공통 API 규칙
Base URL: /api/v1. 모든 JSON 키는 camelCase, DB 컬럼은 snake_case. 날짜는 ISO 8601 UTC, 가격은 정수 KRW, 거리는 정수 미터, 점수는 정수 0~100.

성공: { data: ..., meta?: { page, limit, total } }. 실패: { error: { code, message, details? } }. HTTP 400 잘못된 입력, 401 미인증, 403 권한 없음, 404 없음, 409 중복, 500 서버 오류.

목록 기본 page=1, limit=20(최대 100). 정렬: distanceAsc, priceAsc, scoreDesc. 필터는 URL 쿼리에 보존.

GET은 인증 없이 가능. POST/PUT/PATCH/DELETE의 사용자별 데이터는 서버 인증 컨텍스트에서 userId 결정. 요청 본문 userId를 신뢰하지 않는다.

프론트와 mock 모두 같은 상태코드·응답 구조를 사용한다. 임의의 추가 필드가 필요하면 계약 변경 PR을 제출한다.
# 6. API 엔드포인트 계약


| Method + path | 입력 | 출력 / 권한 |
| --- | --- | --- |
| GET /companies | q? | data: Company[] / 공개 |
| GET /restaurants | companyId, q?, categories?, maxPrice?, partySize?, solo?, hasRoom?, reservation?, sort?, page?, limit? | data: RestaurantCard[], meta / 공개; 반경 1km 강제 |
| GET /restaurants/:id | path id | data: RestaurantDetail / 공개 |
| GET /restaurants/:id/menus | path id | data: Menu[] / 공개 |
| GET /restaurants/:id/reviews | page?, limit? | data: Review[], meta / 공개 |
| GET /ratings/methodology | 없음 | data: weights, minimumReviewCount / 공개 |
| GET /users/me | 세션 | data: User / P2 인증 |
| POST /reviews | restaurantId, rating, content, isAnonymous | data: Review / P2 인증; 201 |
| PATCH /reviews/:id | rating?, content?, isAnonymous? | data: Review / P2 본인 |
| DELETE /reviews/:id | path id | 204 / P2 본인 |
| GET /me/favorites | 없음 | data: RestaurantCard[] / P2 인증 |
| PUT /me/favorites/:restaurantId | path id | data: {isFavorite:true} / P2 인증; 멱등 |
| DELETE /me/favorites/:restaurantId | path id | 204 / P2 인증; 멱등 |
| GET /me/reviews | page?, limit? | data: Review[], meta / P2 인증 |
| GET /me/notification-settings | 없음 | data: NotificationSetting / P2 인증 |
| PUT /me/notification-settings | enabled, localTime, timezone | data: NotificationSetting / P2 인증 |
| POST /pre-registrations/demo | variant: A|B | data: {accepted:true, isDemo:true} / P1 데모 |
| PUT /me/helpfuls/:reviewId (v2.1) | path id | data: {isHelpful:true, helpfulCount} / P2 인증; 멱등; 본인 후기 403 |
| DELETE /me/helpfuls/:reviewId (v2.1) | path id | 204 / P2 인증; 멱등 |
| GET /me/rice-bowl (v2.1) | 없음 | data: {score, reviewPoints, helpfulPoints} / P2 인증 |
| GET /community/posts (v2.1) | page?, limit? | data: CommunityPost[], meta / 공개; 최신순 |
| POST /community/posts (v2.1) | title, content, isAnonymous | data: CommunityPost / P2 인증; 201 |
| DELETE /community/posts/:id (v2.1) | path id | 204 / P2 본인 |
| GET /me/community-grade (v2.1) | 없음 | data: {grade, publicPostCount} / P2 인증 |
| GET /community/hot-topic (v2.1) | 없음 | data: HotTopic 또는 null / 공개 |
| PUT /me/hot-topic-votes/:topicId (v2.1) | choice: A 또는 B | data: HotTopic / P2 인증; 멱등, 다시 보내면 선택 변경 |
| GET /reviewers/best (v2.1) | 없음 | data: BestReviewer[] (0~3명) / 공개 |
| GET /me/attendances (v2.1) | month: YYYY-MM | data: {month, dates[], checkedToday} / P2 인증 |
| PUT /me/attendances/today (v2.1) | 없음 | data: {date, checkedToday:true} / P2 인증; 멱등 |
| GET /me/activities (v2.1) | page?, limit? | data: Activity[], meta / P2 인증; 최신순 |

v2.1 응답 모양

Review에 추가: helpfulCount(정수), isHelpfulByMe(비로그인은 false), authorRiceBowlScore(0~100, 익명 후기는 null)

CommunityPost: id, title, content, isAnonymous, authorDisplayName(익명이면 “익명”), isMine(비로그인은 false), authorGrade(newcomer, regular, leader; 익명 글은 null), isDemo, createdAt. 익명 글의 작성자를 알 수 없도록 userId는 응답에 넣지 않는다.

HotTopic: id, title, optionA, optionB, countA, countB, myChoice(A, B 또는 null), isDemo

BestReviewer: rank, displayName, ~~riceBowlScore, publicReviewCount~~ → weeklyHelpfulCount, riceBowlScore, isDemo. ~~공개 후기 3개 이상인 사용자만 riceBowlScore 내림차순, 동점은 공개 후기가 받은 “도움돼요” 수 내림차순~~ → 공개 후기가 이번 주(한국 시각 월~일)에 받은 “도움돼요” 수(weeklyHelpfulCount) 내림차순, 0개는 제외, 동점은 riceBowlScore 내림차순 (2026-12-23), 그다음 이름 오름차순. userId는 넣지 않는다.

Activity: type(review, favorite, communityPost), targetId(후기·식당·글 ID), restaurantId(글이면 null), title(식당 이름 또는 글 제목), createdAt. 저장하지 않고 후기·찜·글에서 모아 만든다. createdAt이 없는 예전 찜은 넣지 않는다.
# 7. API JSON 계약 예시
GET /api/v1/restaurants?companyId=11111111-1111-4111-8111-111111111111&categories=korean&maxPrice=10000&partySize=4&sort=distanceAsc&page=1&limit=20

200 OK

{

 "data": [{

  "id":"22222222-2222-4222-8222-222222222222",

  "name":"시연 한식당", "category":"korean", "region":"시연 지역",

  "distanceM":420, "priceKRW":9000, "maxTableCapacity":4,

  "soloFriendly":true, "hasRoom":false, "groupReservation":null,

  "score":82, "reviewCount":8, "isDemo":true

 }],

 "meta":{"page":1,"limit":20,"total":1}

}

400 BAD_REQUEST

{"error":{"code":"INVALID_QUERY","message":"partySize must be 1..20"}}

POST /api/v1/reviews

Authorization: Bearer <demo-or-real-session>

{"restaurantId":"22222222-2222-4222-8222-222222222222",

 "rating":4,"content":"시연용 후기입니다.","isAnonymous":true}

201 CREATED

{"data":{"id":"33333333-3333-4333-8333-333333333333",

 "restaurantId":"22222222-2222-4222-8222-222222222222",

 "rating":4,"content":"시연용 후기입니다.","isAnonymous":true,

 "authorDisplayName":"익명", "isDemo":true,

 "createdAt":"2026-12-19T00:00:00Z"}}

RestaurantDetail은 RestaurantCard 필드를 모두 포함하고 menus[], amenities, reviewsPreview[], updatedAt를 추가한다. Rating/Review의 표본 수는 서버에서 일관되게 계산하며, 가상 평점은 실제 사용자 후기와 섞지 않는다.
# 8. 필터·평점·거리 알고리즘
1km: 위경도 Haversine 계산 결과 distanceM <= 1000인 식당만 반환한다. 좌표가 없는 식당은 기본 반경 검색에서 제외하고 “거리 미확인”으로 별도 안내한다.

필터: 서로 다른 조건 AND, categories 복수값 OR. maxPrice는 대표 메뉴 가격, partySize는 maxTableCapacity >= 요청 인원. null은 충족 아님.

점심 적합도(잠정): round(20 × (0.4×valueScore + 0.3×tasteScore + 0.2×convenienceScore + 0.1×groupScore)). 항목 1~5점. 4,5,3,4면 82점. reviewCount < 3이면 score=null, label=평가 부족으로 처리한다.

정렬: scoreDesc에서 score=null은 마지막, 동점은 distanceM 오름차순, 그 다음 name 오름차순. priceKRW=null도 가격 정렬에서 마지막.

카테고리 enum: korean, chinese, japanese, western, snack, other. kidsPolicy/petPolicy는 allowed, restricted, unknown 중 하나 또는 null(미확인).
밥 한 공기(v2.1): min(40, 공개 후기 수 × 2) + min(60, 공개 후기가 받은 “도움돼요” 수 × 3). 0~100. 익명 후기와 그 후기가 받은 “도움돼요”는 넣지 않는다. 점심 적합도와 식당 정렬에는 쓰지 않는다.

커뮤니티 등급(v2.1): 이름을 공개한 글 수로 정한다. 0~2개 newcomer(첫 숟가락), 3~9개 regular(점심 단골), 10개 이상 leader(밥상 반장). 저장하지 않고 글에서 계산한다. 익명 글은 세지 않는다. 밥 한 공기와 권한에는 영향을 주지 않는다.
# 9. 프론트 라우트·컴포넌트·책임


| 파트 | 경로/소유 | 연동 규칙 |
| --- | --- | --- |
| 1 | 공통 app/router, 404, 환경·배포 | 라우터·API 클라이언트·토큰 정의 |
| 2 | Header, BottomNav, SearchBar | 모든 화면에서 동일 컴포넌트 사용 |
| 3 | / 랜딩 A/B | /location 또는 /restaurants로 진입. 베스트 리뷰어 배너(v2.1) |
| 4 | /location, /map | companyId 쿼리 유지, 핀 → /restaurants/:id |
| 5 | /restaurants, /compare | 검색 필터 URL 쿼리 유지, 카드 → 상세 |
| 6 | /restaurants/:id | GET 상세/메뉴/리뷰 사용, 리뷰 버튼 → /reviews/new |
| 7 | /login, /reviews/new, /reviews/:id/edit | LoginGate, 본인 리뷰만 편집 |
| 8 | /my, /my/notifications | 찜·내 후기·알림 설정 API 사용. 밥 한 공기·출석체크·활동 로그(v2.1) |
| 담당 미정 | /games 점심 미니게임 (2026-12-23 추가) | companyId와 필터 쿼리 유지, GET /restaurants만 사용(새 API·데이터 없음), 결과 → /restaurants/:id |
| 담당 미정 | /community, /community/new 커뮤니티 (2026-12-23 추가) | 글쓰기·투표는 LoginGate, 본인 글만 삭제, 시연용·브라우저 저장 안내 필수 |
권장 파일: apps/web/src/{app,components/common,features/restaurants,features/reviews,pages,services,styles,utils,mocks}. services는 restaurantService, reviewService, userService로 나누고, HTTP/Mock 어댑터 교체만으로 화면을 유지한다.
# 10. 개발 파트별 인수 계약 및 순서


| 파트 | 난이도/작업량 | 반드시 제출할 결과물 |
| --- | --- | --- |
| 1 | 6 / 5 | 실행 가능한 repo, 라우팅, 공통 토큰, API mock adapter, 404, 배포 |
| 2 | 5 / 5 | Header/BottomNav/SearchBar props 문서와 화면 적용 |
| 3 | 3 / 5 | 랜딩 A/B, 사전예약 데모 성공/실패 |
| 4 | 9 / 7 | 회사 선택, 1km 지도/핀, 동일 식당 ID |
| 5 | 6 / 7 | 필터·정렬·2~3개 비교·0건 상태 |
| 6 | 5 / 6 | 상세·메뉴·리뷰 목록·찜 UI |
| 7 | 7 / 6 | 데모 로그인·리뷰 CRUD·본인 권한 |
| 8 | 6 / 5 | 내 후기·찜 동기화, 알림 설정 데모 |
진행 의존성: 1 → 2 → (3·4·5 병렬) → 6 → 7 → 8. 4번 지도와 7번 로그인/리뷰를 우선 기술 검증한다. 팀의 난이도/작업량은 상대평가이며 소요시간이 아니다.
# 11. 테스트 계약 (AI 생성 코드 공통 검수)
TC-01 companyId 유효 → 1km 이내 식당만 노출, 경계값 1000m 포함·1001m 제외

TC-02 한식 + 1만원 이하 + 4인 → 모든 조건 충족, null 가격은 제외

TC-03 검색 결과 0건 → EmptyState 및 초기화 버튼

TC-04 지도 핀과 목록 카드 → 동일한 /restaurants/:id

TC-05 상세 뒤로 가기 → 검색어·필터·정렬·페이지 유지

TC-06 평가 2건 → score=null·평가 부족, 점수 정렬 후순위

TC-07 리뷰 작성 비로그인 → 401 또는 로그인 이동; 타인 수정/삭제 → 403

TC-08 찜 중복 PUT → 중복 행 없음, DELETE 반복 호출도 안전

TC-09 360/768/1280px 레이아웃 및 노랑·주황 토큰 적용

TC-10 가상 식당·후기·예약 접수 → 시연용임을 명확히 표시

TC-11 알림 설정 변경 → 저장/조회 일치, 실제 발송을 구현했다고 표시하지 않음

TC-12 존재하지 않는 ID/URL → 404 또는 표준 오류 응답

TC-13 비로그인 “도움돼요” → 401 또는 로그인 이동; 본인 후기 → 403

TC-14 “도움돼요” 후 새로고침 → 개수·상태 유지; 다시 누르면 취소되고 1 감소

TC-15 밥 한 공기 → 공개 후기 5개·“도움돼요” 4개면 22, 32개·0개면 40, 20개·20개면 100; 100 초과 없음

TC-16 익명 후기 → authorRiceBowlScore=null, 작성자 점수에도 미포함

TC-17 “도움돼요” → 점심 적합도·목록 순서 불변

TC-18 룰렛 → 고른 회사의 1km 안, 적용한 조건에 맞는 식당만 최대 8곳. 뺀 식당은 뽑히지 않음. 결과는 같은 /restaurants/:id를 엶

TC-19 룰렛 후보 1곳 → 바로 표시, 0곳 → 조건 변경 안내

TC-20 밸런스게임 5문항 → 고른 음식 종류의 식당만 최대 3곳. “더 보기”는 같은 조건의 목록을 엶 (2026-12-23 추가: 질문마다 선택지는 항상 2개, 종류가 여럿이면 무작위 2개. 결과는 답과 많이 맞는 순, 같으면 가까운 순)

TC-21 실제 장소에서 밸런스게임 → 할 수 없는 이유와 룰렛 안내

TC-22 움직임 줄이기를 켬 → 회전 없이 결과 표시

TC-23 비로그인 → 커뮤니티 읽기 가능; 글쓰기·투표는 401 또는 로그인 이동

TC-24 글쓰기 → 목록 맨 위 표시, 새로고침 후 유지; 빈 값·제목 50자 초과·내용 500자 초과는 400

TC-25 타인 글 삭제 → 403; 본인 글에만 삭제 버튼

TC-26 핫 토픽 투표 변경 → 한쪽 1 감소·다른 쪽 1 증가, 합계 유지

TC-27 커뮤니티 → 시연용·브라우저 저장 안내 표시; 익명 글에 작성자 정보 없음

TC-28 베스트 리뷰어 → ~~공개 후기 3개 이상만, 최대 3명, 점수순~~ → 이번 주에 받은 “도움돼요” 순, 최대 3명, 0개는 제외; 월요일 0시(한국 시각)에 새로 셈 (2026-12-23); 익명 후기만 쓴 사용자 제외; 0명이면 배너 숨김

TC-29 출석 PUT 반복 → 하루 1건; Asia/Seoul 날짜가 바뀌면 다시 가능

TC-30 후기·찜·글 추가 → 활동 로그 맨 위 표시, 삭제·해제 시 사라짐; 다른 사용자의 기록은 보이지 않음

TC-31 날짜 없이 저장된 예전 찜 → 찜 목록에 유지, 활동 로그에서 제외

TC-32 커뮤니티 등급 → 공개 글 2개 newcomer, 3·9개 regular, 10개 leader; 익명 글은 미포함·authorGrade=null; 글 삭제 시 다시 계산
# 12. AI 바이브 코딩 공통 프롬프트 (복사해서 사용)
너는 Team 4 밥잘알 프로젝트의 [파트 번호] 담당 개발자다.

첨부된 「밥잘알 AI 공동개발 통합 설계 계약서 v2.1」을 최우선 규칙으로 따른다.

내 담당 범위: [파트 번호와 화면].

1) DB 테이블, JSON 키, API 경로, 라우트, UUID ID 타입을 임의 변경하지 마라.

2) P0/P1/P2 범위를 지키고 타 파트 공통 컴포넌트를 중복 구현하지 마라.

3) API가 아직 없으면 동일한 응답 계약의 mock adapter를 만들어라.

4) 결과물은 변경 파일 목록, 구현 코드, 연결 API, 테스트 방법,

   미구현 사항, 타 파트 의존성 순서로 제시하라.

5) 계약에 없는 필드/기능이 필요하면 먼저 '계약 변경 제안'으로 분리하라.

6) 노랑 #F5A623·주황 #E67E22 브랜드 토큰과 접근성 규칙을 지켜라.

7) 가상 데이터는 시연용임을 표시하고 실제 리뷰/인증처럼 꾸미지 마라.
# 13. 변경 관리·미확정 결정
계약 변경 절차: ① 변경 제안서(ID, 이유, 영향 API/DB/화면) → ② 관련 파트 리뷰 → ③ 본 문서 버전 변경 → ④ migration/OpenAPI/mock/테스트 동시 갱신 → ⑤ main 병합. 단독 AI가 스키마를 변경한 PR은 병합하지 않는다.

팀 확정 필요: Express/PostgreSQL/Prisma 채택 여부, 지도 API 또는 모의 지도, 인증 구현 수준, 랜딩 A/B 차이, 사전예약 실제 저장 여부, 알림 발송 여부, 평가 척도(수진님과 협의), 파트별 담당자·일정·배포 환경, 점심 미니게임·커뮤니티 담당자. 본 문서는 AI 일괄 구현을 위한 권장 계약이며 팀 확정 전에는 제안안이다.

출처: 사용자 제공 강사 피드백, 8개 개발 파트 업무표, 밥잘알 서비스 기획서·웹서비스 설계서·프론트엔드 개발 가이드. 시연 데이터와 예시는 실제 식당/운영 성과가 아니다.

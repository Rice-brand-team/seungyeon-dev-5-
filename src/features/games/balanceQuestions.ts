/**
 * 밸런스게임 질문 목록 — 질문을 더하거나 고칠 때는 이 파일만 바꾼다.
 *
 * ■ 질문 추가하기: 아래 칸 중 맞는 곳에 이 모양을 복사해 넣는다.
 *
 *     {
 *       prompt: '밥파인가요, 면파인가요?',
 *       options: [
 *         { label: '밥', menus: ['밥', '백반'] },
 *         { label: '면', menus: ['면', '우동'] },
 *       ],
 *     },
 *
 *   - prompt  : 화면에 나오는 질문
 *   - options : 선택지. 2개 이상 적는다. 화면에는 항상 2개만 나오고,
 *               3개 이상 적으면 그중 2개를 무작위로 뽑는다.
 *   - topic   : (선택) 비슷한 질문끼리 같은 말을 적으면 한 게임에 함께 나오지 않는다.
 *
 * ■ 답을 결과에 반영하기: 선택지에 아래 중 하나를 적는다. 안 적으면 재미로만 묻는다.
 *
 *   - menus: ['짬뽕', '라면']      이름에 이 글자가 들어간 메뉴가 있는 식당
 *   - exceptMenus: ['탕수육']      menus에서 찾을 때 빼고 볼 메뉴 (예: '탕'을 찾을 때)
 *   - withoutMenus: ['치즈']       이런 메뉴가 하나도 없는 식당
 *   - trait: 'solo'                식당 정보로 고르기
 *       solo(혼밥 가능) · group(6인 이상 자리) · cheap(9,000원 이하) · highScore(85점 이상)
 *
 * ■ 고친 뒤: `npm run build`가 통과하는지 보고, `/games?game=balance`에서 해 본다.
 */
import type { BalanceQuestionList, FirstQuestion } from './balanceMatch'

// ── 여러 질문이 함께 쓰는 메뉴 묶음. 새 메뉴가 생기면 여기에 더한다. ──────────

/** 밥 메뉴 */
const RICE = ['밥', '백반', '카레']
/** 면 메뉴 */
const NOODLE = ['면', '우동', '파스타', '국수', '짬뽕']
/** 국물 있는 메뉴. '탕'이 탕수육도 찾으므로 exceptMenus와 함께 쓴다. */
const SOUP = ['찌개', '국밥', '짬뽕', '우동', '라면', '국수', '어묵', '수프', '탕']
/** 국물 없는 메뉴 */
const NO_SOUP = [
  '김밥', '초밥', '솥밥', '덮밥', '볶음', '제육', '불고기', '카레', '짜장', '돈가스', '돈까스', '탕수육',
  '군만두', '튀김', '떡볶이', '파스타', '피자', '샌드위치', '샐러드',
]
/** 찌개 · 탕. exceptMenus: ['탕수육']과 함께 쓴다. */
const STEW = ['찌개', '국밥', '탕']
/** 볶음 · 구이 */
const STIR_OR_GRILL = ['볶음', '제육', '불고기', '구이']
/** 튀긴 메뉴 */
const FRIED = ['튀김', '돈가스', '돈까스', '탕수육', '군만두', '스프링롤']
/** 구운 메뉴 */
const GRILLED = ['구이', '불고기', '피자', '오븐']
/** 찐 메뉴. exceptMenus: ['탕수육']과 함께 쓴다. */
const STEAMED = ['찜', '수육']
/** 매운 메뉴 */
const SPICY = ['김치찌개', '떡볶이', '짬뽕', '제육', '라면']
/** 안 매운 메뉴 */
const MILD = [
  '된장', '백반', '국밥', '솥밥', '초밥', '우동', '김밥', '돈가스', '돈까스', '샌드위치', '수프', '크림',
  '샐러드', '쌀국수', '볶음밥', '짜장',
]
/** 고기 메뉴 */
const MEAT = ['고기', '제육', '돈가스', '돈까스', '국밥', '수육', '치킨']
/** 해산물 메뉴 */
const SEAFOOD = ['초밥', '짬뽕', '참치', '어묵', '해물', '생선', '회덮밥']
/** 채소 메뉴 */
const VEGETABLE = ['버섯', '곤드레', '야채', '채소', '샐러드']
/** 치즈 메뉴 */
const CHEESE = ['치즈', '피자']

// ── 1번 질문: 음식 종류. 식당이 있는 종류 중 2개를 무작위로 뽑는다. ─────────────

export const FIRST_QUESTION: FirstQuestion = {
  prompt: '오늘은 어떤 음식이 끌리나요?',
  // korean 한식 · chinese 중식 · japanese 일식 · western 양식 · snack 분식
  categories: ['korean', 'chinese', 'japanese', 'western', 'snack'],
}

// ── 2~5번 질문 ─────────────────────────────────────────────

export const BALANCE_QUESTIONS: BalanceQuestionList = {
  /** 2번 질문: 맛 · 자극 */
  taste: [
    {
      topic: '매운맛',
      prompt: '매운 거, 괜찮아요?',
      options: [
        { label: '매운 음식', menus: SPICY },
        { label: '안 매운 음식', menus: MILD },
      ],
    },
    {
      prompt: '지금 당기는 맛은?',
      options: [{ label: '달콤한 맛' }, { label: '짭짤한 맛' }],
    },
    {
      prompt: '둘 중 더 끌리는 맛은?',
      options: [{ label: '새콤한 맛' }, { label: '고소한 맛' }],
    },
    {
      topic: '매운맛',
      prompt: '오늘 입맛은 어느 쪽?',
      options: [
        {
          label: '담백한 음식',
          menus: ['백반', '국밥', '솥밥', '초밥', '우동', '김밥', '샐러드', '쌀국수', '수프'],
        },
        {
          label: '자극적인 음식',
          menus: ['김치찌개', '떡볶이', '짬뽕', '제육', '라면', '짜장', '탕수육'],
        },
      ],
    },
    {
      topic: '매운맛',
      prompt: '속을 풀어 줄 한 그릇은?',
      options: [
        { label: '얼큰한 음식', menus: ['김치찌개', '짬뽕', '라면'] },
        { label: '시원한 음식', menus: ['냉면', '냉모밀', '콩국수'] },
      ],
    },
    {
      topic: '국물',
      prompt: '국물은 어떤 게 좋아요?',
      options: [
        { label: '진한 국물', menus: ['찌개', '국밥', '짬뽕'] },
        { label: '맑은 국물', menus: ['우동', '어묵', '쌀국수'] },
      ],
    },
    {
      prompt: '오후 회의가 있다면?',
      options: [{ label: '그래도 마늘 듬뿍' }, { label: '마늘 없이' }],
    },
    {
      topic: '치즈',
      prompt: '치즈, 넣을까요?',
      options: [
        { label: '치즈 듬뿍', menus: CHEESE },
        { label: '치즈 없이', withoutMenus: CHEESE },
      ],
    },
    {
      prompt: '양념은 어느 정도?',
      options: [
        {
          label: '양념 가득',
          menus: ['제육', '불고기', '떡볶이', '짜장', '탕수육', '카레'],
        },
        {
          label: '재료 본연의 맛',
          menus: ['초밥', '솥밥', '샐러드', '수육', '백반'],
          exceptMenus: ['탕수육'],
        },
      ],
    },
    {
      topic: '튀김',
      prompt: '씹는 맛은 어느 쪽?',
      options: [
        { label: '바삭바삭', menus: FRIED },
        {
          label: '촉촉하게',
          menus: ['찜', '수육', '계란말이', '초밥', '파스타', '솥밥'],
          exceptMenus: ['탕수육'],
        },
      ],
    },
    {
      topic: '매운맛',
      prompt: '소스를 하나만 고른다면?',
      options: [
        { label: '달달한 소스', menus: ['불고기', '탕수육', '돈가스', '돈까스'] },
        { label: '매콤한 소스', menus: ['떡볶이', '제육'] },
      ],
    },
    {
      topic: '매운맛',
      prompt: '마지막 한 방울은?',
      options: [{ label: '고소한 참기름' }, { label: '매콤한 고추기름' }],
    },
  ],

  /** 3번 질문: 식사 형태 */
  form: [
    {
      prompt: '밥파인가요, 면파인가요?',
      options: [
        { label: '밥', menus: RICE },
        { label: '면', menus: NOODLE },
      ],
    },
    {
      topic: '국물',
      prompt: '국물이 있어야 할까요?',
      options: [
        { label: '국물 있는 음식', menus: SOUP, exceptMenus: ['탕수육'] },
        { label: '국물 없는 음식', menus: NO_SOUP },
      ],
    },
    {
      topic: '국물',
      prompt: '밥상 한가운데 놓고 싶은 건?',
      options: [
        { label: '찌개 · 탕', menus: STEW, exceptMenus: ['탕수육'] },
        { label: '볶음 · 구이', menus: STIR_OR_GRILL },
      ],
    },
    {
      prompt: '회를 먹는다면?',
      options: [
        { label: '초밥', menus: ['초밥'] },
        { label: '회덮밥', menus: ['회덮밥'] },
      ],
    },
    {
      topic: '국물',
      prompt: '밥 한 그릇, 어떻게 먹을까요?',
      options: [
        { label: '국밥', menus: ['국밥'] },
        { label: '덮밥', menus: ['덮밥', '카레'] },
      ],
    },
    {
      prompt: '이탈리아 음식이라면?',
      options: [
        { label: '파스타', menus: ['파스타'] },
        { label: '리조또', menus: ['리조또'] },
      ],
    },
    {
      topic: '온도',
      prompt: '면 요리를 고른다면?',
      options: [
        { label: '냉면', menus: ['냉면'] },
        { label: '칼국수', menus: ['칼국수'] },
      ],
    },
    {
      topic: '온도',
      prompt: '지금 당기는 온도는?',
      options: [
        {
          label: '뜨거운 음식',
          menus: ['찌개', '국밥', '짬뽕', '우동', '라면', '쌀국수', '어묵', '수프'],
        },
        {
          label: '차가운 음식',
          menus: ['냉면', '샐러드', '초밥', '김밥', '샌드위치'],
        },
      ],
    },
    {
      prompt: '밥상 앞 나의 스타일은?',
      options: [{ label: '비벼 먹기' }, { label: '따로 먹기' }],
    },
    {
      prompt: '상차림은 어느 쪽?',
      options: [
        {
          label: '한 그릇 음식',
          menus: ['국밥', '덮밥', '볶음밥', '잡채밥', '카레', '면', '우동', '파스타', '국수', '짬뽕'],
        },
        { label: '여러 반찬', menus: ['백반', '정식', '솥밥'] },
      ],
    },
    {
      prompt: '어떻게 먹는 게 편해요?',
      options: [
        {
          label: '손으로 먹는 음식',
          menus: ['샌드위치', '피자', '햄버거', '김밥', '스프링롤'],
        },
        {
          label: '숟가락 · 젓가락으로 먹는 음식',
          menus: ['찌개', '국밥', '솥밥', '볶음밥', '카레', '면', '우동', '파스타', '국수', '짬뽕'],
        },
      ],
    },
  ],

  /** 4번 질문: 재료 · 조리 */
  ingredient: [
    {
      topic: '고기와 채소',
      prompt: '오늘의 주인공은?',
      options: [
        { label: '고기 요리', menus: MEAT },
        { label: '해산물 요리', menus: SEAFOOD },
      ],
    },
    {
      topic: '고기와 채소',
      prompt: '접시를 채운다면?',
      options: [
        { label: '고기 위주', menus: MEAT },
        { label: '채소 위주', menus: VEGETABLE },
      ],
    },
    {
      topic: '튀김',
      prompt: '하나만 먹을 수 있다면?',
      options: [
        { label: '돈까스', menus: ['돈가스', '돈까스'] },
        { label: '치킨', menus: ['치킨'] },
      ],
    },
    {
      prompt: '둘 중 오늘은?',
      options: [
        { label: '햄버거', menus: ['버거'] },
        { label: '피자', menus: ['피자'] },
      ],
    },
    {
      topic: '튀김',
      prompt: '어떻게 익힌 게 좋아요?',
      options: [
        { label: '튀긴 음식', menus: FRIED },
        { label: '구운 음식', menus: GRILLED },
      ],
    },
    {
      prompt: '조리법을 고른다면?',
      options: [
        { label: '볶음 요리', menus: ['볶음', '제육'] },
        { label: '찜 요리', menus: STEAMED, exceptMenus: ['탕수육'] },
      ],
    },
    {
      topic: '튀김',
      prompt: '바삭함이냐, 부드러움이냐?',
      options: [
        { label: '바삭한 튀김', menus: FRIED },
        { label: '부드러운 찜', menus: STEAMED, exceptMenus: ['탕수육'] },
      ],
    },
    {
      prompt: '고기를 뜯는다면?',
      options: [{ label: '뼈 있는 고기' }, { label: '순살 고기' }],
    },
    {
      prompt: '더 끌리는 쪽은?',
      options: [{ label: '갓 조리한 음식' }, { label: '숙성된 음식' }],
    },
    {
      prompt: '고기를 고른다면?',
      options: [
        {
          label: '돼지고기',
          menus: ['돼지', '순대', '제육', '돈가스', '돈까스', '수육'],
        },
        { label: '소고기', menus: ['불고기', '소고기', '갈비'] },
        { label: '닭고기', menus: ['치킨', '닭'] },
        { label: '오리고기', menus: ['오리'] },
      ],
    },
    {
      prompt: '바다에서 온 재료 중에는?',
      options: [
        { label: '새우', menus: ['새우'] },
        { label: '오징어', menus: ['오징어'] },
        { label: '생선', menus: ['생선', '참치', '초밥', '어묵'] },
        { label: '조개류', menus: ['조개', '바지락', '홍합'] },
      ],
    },
    {
      prompt: '반찬 하나를 더한다면?',
      options: [
        { label: '계란', menus: ['계란'] },
        { label: '두부', menus: ['두부'] },
      ],
    },
    {
      topic: '고기와 채소',
      prompt: '듬뿍 넣고 싶은 건?',
      options: [
        { label: '버섯', menus: ['버섯'] },
        { label: '채소', menus: ['곤드레', '야채', '채소', '샐러드'] },
      ],
    },
    {
      topic: '치즈',
      prompt: '토핑을 하나 올린다면?',
      options: [
        { label: '치즈', menus: CHEESE },
        { label: '계란', menus: ['계란'] },
      ],
    },
    {
      prompt: '짭짤한 토핑은?',
      options: [{ label: '햄 · 소시지' }, { label: '베이컨' }],
    },
    {
      prompt: '포슬포슬한 쪽은?',
      options: [{ label: '감자' }, { label: '고구마' }],
    },
    {
      prompt: '아삭한 나물은?',
      options: [{ label: '숙주' }, { label: '콩나물' }],
    },
  ],

  /** 5번 질문: 식사 스타일 · 기분 · 재미 */
  style: [
    {
      topic: '양',
      prompt: '오늘 점심은 얼마나?',
      options: [
        {
          label: '든든하게 한 끼',
          menus: ['국밥', '정식', '백반', '제육', '돈가스', '돈까스', '볶음밥', '피자'],
        },
        {
          label: '가볍게 한 끼',
          menus: ['샐러드', '샌드위치', '김밥', '수프', '어묵'],
        },
      ],
    },
    {
      prompt: '오늘은 누구와?',
      options: [
        {
          label: '혼자 먹기 좋은 곳',
          trait: 'solo',
        },
        {
          label: '여럿이 먹기 좋은 곳',
          trait: 'group',
        },
      ],
    },
    {
      topic: '속도',
      prompt: '점심시간은 어떻게?',
      options: [{ label: '빠르게 먹기' }, { label: '여유롭게 먹기' }],
    },
    {
      topic: '양',
      prompt: '한 끼를 채우는 방법은?',
      options: [
        { label: '다양한 메뉴 조금씩' },
        { label: '한 가지 메뉴 푸짐하게' },
      ],
    },
    {
      topic: '양',
      prompt: '무료로 하나 더 준다면?',
      options: [{ label: '밥 추가' }, { label: '반찬 추가' }],
    },
    {
      prompt: '사이드 메뉴는?',
      options: [
        { label: '메인 메뉴에 집중' },
        { label: '사이드 메뉴도 중요' },
      ],
    },
    {
      topic: '익숙함',
      prompt: '메뉴판 앞에서 나는?',
      options: [{ label: '익숙한 단골 메뉴' }, { label: '새로운 도전 메뉴' }],
    },
    {
      topic: '가격과 맛',
      prompt: '더 중요한 건?',
      options: [
        {
          label: '가성비',
          trait: 'cheap',
        },
        {
          label: '맛과 품질',
          trait: 'highScore',
        },
      ],
    },
    {
      topic: '가격과 맛',
      prompt: '어떤 식당이 더 좋아요?',
      options: [{ label: '양이 많은 식당' }, { label: '맛이 뛰어난 식당' }],
    },
    {
      prompt: '먹을 때 더 좋은 건?',
      options: [{ label: '먹기 편한 음식' }, { label: '먹는 재미가 있는 음식' }],
    },
    {
      topic: '온도',
      prompt: '마음속 오늘 날씨는?',
      options: [
        { label: '비 오는 날 먹고 싶은 음식' },
        { label: '더운 날 먹고 싶은 음식' },
      ],
    },
    {
      topic: '기분',
      prompt: '지금 나에게 필요한 건?',
      options: [
        { label: '피곤할 때 먹는 음식' },
        { label: '기분 좋을 때 먹는 음식' },
      ],
    },
    {
      topic: '기분',
      prompt: '오전 근무를 마친 나에게?',
      options: [{ label: '스트레스 해소 음식' }, { label: '기분 전환 음식' }],
    },
    {
      topic: '기분',
      prompt: '오늘 컨디션은?',
      options: [{ label: '해장이 필요해요' }, { label: '에너지 충전이 필요해요' }],
    },
    {
      topic: '고기와 채소',
      prompt: '오늘 기분에 맞는 건?',
      options: [
        { label: '든든한 고기', menus: MEAT },
        { label: '산뜻한 채소', menus: VEGETABLE },
      ],
    },
    {
      topic: '익숙함',
      prompt: '오늘 발길이 향하는 곳은?',
      options: [{ label: '익숙한 동네 맛집' }, { label: '새로운 맛집 탐방' }],
    },
    {
      topic: '속도',
      prompt: '줄이 길다면?',
      options: [
        { label: '기다려서 먹는 맛집' },
        { label: '바로 들어갈 수 있는 식당' },
      ],
    },
    {
      prompt: '식당 분위기는?',
      options: [{ label: '깔끔한 식당' }, { label: '분위기 좋은 식당' }],
    },
    {
      topic: '평생 하나',
      prompt: '평생 하나만 먹어야 한다면?',
      options: [
        { label: '김치찌개', menus: ['김치찌개'] },
        { label: '된장찌개', menus: ['된장찌개'] },
      ],
    },
    {
      topic: '평생 하나',
      prompt: '평생 하나만 먹어야 한다면?',
      options: [
        { label: '짜장면', menus: ['짜장면'] },
        { label: '짬뽕', menus: ['짬뽕'] },
      ],
    },
    {
      topic: '평생 하나',
      prompt: '평생 하나만 먹어야 한다면?',
      options: [
        { label: '돈까스', menus: ['돈가스', '돈까스'] },
        { label: '제육볶음', menus: ['제육'] },
      ],
    },
    {
      prompt: '밥 먹고 나면?',
      options: [{ label: '디저트는 필수' }, { label: '디저트 없이 끝' }],
    },
    {
      topic: '익숙함',
      prompt: '일주일 점심을 정한다면?',
      options: [{ label: '최애 메뉴 하나로' }, { label: '매일 새로운 메뉴로' }],
    },
    {
      topic: '가격과 맛',
      prompt: '어려운 선택이에요!',
      options: [
        { label: '맛은 최고지만 양이 적음' },
        { label: '맛은 평범하지만 양이 많음' },
      ],
    },
  ],
}

/** 한 주는 한국 시각으로 월요일 0시에 시작해 일요일에 끝난다. */
const DAY_MS = 24 * 60 * 60 * 1000
const KST_OFFSET_MS = 9 * 60 * 60 * 1000

export function getWeekStart(now: Date = new Date()): Date {
  const today = Math.floor((now.getTime() + KST_OFFSET_MS) / DAY_MS)
  // 1970-01-01은 목요일이라, 3을 더하면 월요일이 0이 된다
  const daysFromMonday = (today + 3) % 7
  return new Date((today - daysFromMonday) * DAY_MS - KST_OFFSET_MS)
}

/** 예) "12월 21일~12월 27일" */
export function formatWeekRange(now: Date = new Date()): string {
  const start = getWeekStart(now)
  const end = new Date(start.getTime() + 6 * DAY_MS)
  const formatter = new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  })
  return `${formatter.format(start)}~${formatter.format(end)}`
}

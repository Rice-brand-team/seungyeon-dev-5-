import { useEffect, useState } from 'react'
import { userService } from '../services'
import styles from './AppLayout.module.css'

const CHECK_INTERVAL_MS = 15_000
const TOAST_DURATION_MS = 8_000

function getZonedClock(date: Date, timeZone: string) {
  const fields: Record<string, string> = {}
  for (const part of new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)) {
    fields[part.type] = part.value
  }

  const { year, month, day, hour, minute } = fields
  if (!year || !month || !day || !hour || !minute) {
    throw new Error('Could not read the current time in the notification time zone')
  }

  return {
    date: `${year}-${month}-${day}`,
    time: `${hour}:${minute}`,
  }
}

export function LunchNotificationScheduler() {
  const [showNotice, setShowNotice] = useState(false)

  useEffect(() => {
    let isMounted = true
    let toastTimeout: number | undefined

    async function checkSchedule() {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') {
        return
      }

      try {
        const { data: user } = await userService.getMeOrNull()
        if (!isMounted || !user) return

        const { data: setting } = await userService.getNotificationSetting()
        if (!isMounted || !setting.enabled) return

        const now = getZonedClock(new Date(), setting.timezone)
        if (now.time < setting.localTime) return

        const { data: claimed } = await userService.claimNotificationForDate(now.date)
        if (!isMounted || !claimed) return

        new Notification('밥잘알', { body: '점심 고를 시간이에요' })
        setShowNotice(true)
        if (toastTimeout !== undefined) window.clearTimeout(toastTimeout)
        toastTimeout = window.setTimeout(() => setShowNotice(false), TOAST_DURATION_MS)
      } catch (error) {
        console.error('점심 알림을 표시하지 못했어요.', error)
      }
    }

    void checkSchedule()
    const interval = window.setInterval(() => void checkSchedule(), CHECK_INTERVAL_MS)

    return () => {
      isMounted = false
      window.clearInterval(interval)
      if (toastTimeout !== undefined) window.clearTimeout(toastTimeout)
    }
  }, [])

  if (!showNotice) return null
  return (
    <div className={styles.notificationToast} role="status" aria-live="polite">
      <span className="material-symbols-rounded" aria-hidden="true">notifications</span>
      점심 고를 시간이에요
    </div>
  )
}

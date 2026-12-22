import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES } from '../constants/routes'
import { userService } from '../services'
import type { User } from '../types'
import styles from './NotificationPage.module.css'

type BrowserPermission = NotificationPermission | 'unsupported'

function getBrowserPermission(): BrowserPermission {
  return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
}

export function NotificationPage() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isEnabled, setIsEnabled] = useState(false)
  const [localTime, setLocalTime] = useState('11:30')
  const [permission, setPermission] = useState<BrowserPermission>(getBrowserPermission)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadSettings() {
      try {
        const { data: currentUser } = await userService.getMeOrNull()
        if (!isMounted) return
        setUser(currentUser)
        if (!currentUser) return

        const { data: setting } = await userService.getNotificationSetting()
        if (isMounted) {
          setIsEnabled(setting.enabled)
          setLocalTime(setting.localTime)
        }
      } catch (loadError) {
        console.error('점심 알림 설정을 불러오지 못했어요.', loadError)
        if (isMounted) setError('알림 설정을 불러오지 못했어요. 새로고침 후 다시 시도해 주세요.')
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadSettings()
    return () => {
      isMounted = false
    }
  }, [])

  async function handleToggle(enabled: boolean) {
    setError('')
    setStatus('')
    if (!enabled) {
      setIsEnabled(false)
      return
    }
    if (typeof Notification === 'undefined') {
      setPermission('unsupported')
      setError('이 브라우저는 알림을 지원하지 않아요.')
      return
    }

    try {
      const nextPermission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission()
      setPermission(nextPermission)
      if (nextPermission !== 'granted') {
        setIsEnabled(false)
        setError(
          nextPermission === 'denied'
            ? '알림이 차단되어 있어요. 아래 안내에 따라 브라우저 설정을 바꿔 주세요.'
            : '알림을 허용해야 점심 알림을 받을 수 있어요.',
        )
        return
      }
      setIsEnabled(true)
    } catch (permissionError) {
      console.error('브라우저 알림 권한을 요청하지 못했어요.', permissionError)
      setError('브라우저에서 알림 권한을 요청하지 못했어요. 사이트 설정을 확인해 주세요.')
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setStatus('')
    if (!user) return
    if (isEnabled && (permission !== 'granted' || typeof Notification === 'undefined')) {
      setError('브라우저 알림을 허용한 뒤 저장해 주세요.')
      return
    }

    setIsSaving(true)
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul'
      await userService.updateNotificationSetting({
        enabled: isEnabled,
        localTime,
        timezone,
      })
      setStatus(isEnabled ? '점심 알림을 저장했어요.' : '점심 알림을 껐어요.')
    } catch (saveError) {
      console.error('점심 알림 설정을 저장하지 못했어요.', saveError)
      setError('알림 설정을 저장하지 못했어요. 입력한 시간을 확인해 주세요.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <Link className={styles.backLink} to={ROUTES.MY}>← 마이페이지</Link>
          <span className={styles.eyebrow}>LUNCH REMINDER</span>
          <h1 className={styles.title}>점심 알림 설정</h1>
          <p className={styles.subtitle}>원하는 시간에 하루 한 번, 점심 고를 시간을 알려드려요.</p>
        </header>

        {isLoading && <p className={styles.notice}>알림 설정을 불러오는 중이에요.</p>}
        {!isLoading && !user && (
          <section className={styles.loginPrompt}>
            <h2>로그인이 필요해요</h2>
            <p>데모 계정으로 로그인한 뒤 나만의 점심 알림을 설정해 주세요.</p>
            <Link to={ROUTES.LOGIN}>로그인하기</Link>
          </section>
        )}

        {!isLoading && user && (
          <form className={styles.settingsCard} onSubmit={handleSave}>
            <div className={styles.toggleRow}>
              <div>
                <label className={styles.settingTitle} htmlFor="lunch-notification">
                  하루 한 번 알림 받기
                </label>
                <p className={styles.settingDescription}>켜 두면 선택한 시간에 알림을 보내요.</p>
              </div>
              <label className={styles.switch}>
                <input
                  id="lunch-notification"
                  type="checkbox"
                  role="switch"
                  checked={isEnabled}
                  disabled={permission === 'unsupported' || isSaving}
                  onChange={(event) => void handleToggle(event.currentTarget.checked)}
                />
                <span className={styles.switchVisual} aria-hidden="true" />
              </label>
            </div>

            <div className={styles.timeSetting}>
              <label className={styles.settingTitle} htmlFor="lunch-time">알림 받을 시간</label>
              <input
                className={styles.timeInput}
                id="lunch-time"
                type="time"
                value={localTime}
                disabled={isSaving}
                onChange={(event) => setLocalTime(event.currentTarget.value)}
              />
            </div>

            {permission === 'unsupported' && (
              <div className={styles.permissionGuide} role="alert">
                이 브라우저는 웹 알림을 지원하지 않아요. 알림을 지원하는 브라우저에서 다시 설정해 주세요.
              </div>
            )}
            {permission === 'denied' && (
              <div className={styles.permissionGuide} role="alert">
                <strong>브라우저에서 알림이 차단되어 있어요.</strong>
                <ol>
                  <li>주소창 왼쪽의 사이트 정보 아이콘을 눌러요.</li>
                  <li>사이트 설정에서 알림을 찾아 허용으로 바꿔요.</li>
                  <li>이 페이지로 돌아와 알림을 다시 켜 주세요.</li>
                </ol>
              </div>
            )}
            {permission === 'default' && (
              <p className={styles.permissionHint}>알림을 켜면 브라우저가 알림 권한을 요청해요.</p>
            )}

            <p className={styles.deliveryNote}>{LABELS.DEMO_NOTIFICATION}</p>
            {error && <p className={styles.error} role="alert">{error}</p>}
            {status && <p className={styles.success} role="status">{status}</p>}
            <button className={styles.saveButton} type="submit" disabled={isSaving}>
              {isSaving ? '저장 중…' : '설정 저장하기'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

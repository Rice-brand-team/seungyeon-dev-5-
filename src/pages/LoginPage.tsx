import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES } from '../constants/routes'
import { userService } from '../services'
import type { User } from '../types'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const navigate = useNavigate()
  const [users, setUsers] = useState<User[]>([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadUsers() {
      try {
        const { data } = await userService.getDemoUsers()
        if (isMounted) {
          setUsers(data)
          setSelectedUserId(data[0]?.id ?? '')
        }
      } catch (loadError) {
        console.error('데모 계정 목록을 불러오지 못했어요.', loadError)
        if (isMounted) setError('데모 계정을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.')
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadUsers()
    return () => {
      isMounted = false
    }
  }, [])

  async function handleLogin() {
    if (!selectedUserId) return
    setIsSubmitting(true)
    setError('')
    try {
      await userService.loginDemo(selectedUserId)
      navigate(ROUTES.MY)
    } catch (loginError) {
      console.error('데모 로그인을 완료하지 못했어요.', loginError)
      setError('로그인하지 못했어요. 계정을 다시 선택해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.card} aria-labelledby="login-title">
        <span className={styles.badge}>{LABELS.DEMO_LOGIN}</span>
        <h1 className={styles.title} id="login-title">내 점심 기록을 모아보세요</h1>
        <p className={styles.description}>
          찜한 식당과 내가 쓴 후기를 확인하고 점심 알림을 설정할 수 있어요.
        </p>

        <fieldset className={styles.accountList} disabled={isLoading || isSubmitting}>
          <legend>로그인할 데모 계정</legend>
          {users.map((user) => (
            <label
              className={`${styles.accountOption}${selectedUserId === user.id ? ` ${styles.accountSelected}` : ''}`}
              key={user.id}
            >
              <input
                type="radio"
                name="demo-user"
                value={user.id}
                checked={selectedUserId === user.id}
                onChange={() => setSelectedUserId(user.id)}
              />
              <span className={styles.accountText}>
                <strong>{user.displayName}</strong>
                <span>찜 목록과 후기는 이 계정에 저장돼요.</span>
              </span>
            </label>
          ))}
          {isLoading && <p className={styles.helperText}>계정을 불러오는 중이에요.</p>}
          {!isLoading && users.length === 0 && !error && (
            <p className={styles.helperText}>사용할 수 있는 데모 계정이 없어요.</p>
          )}
        </fieldset>

        {error && <p className={styles.error} role="alert">{error}</p>}
        <button
          className={styles.submitButton}
          type="button"
          disabled={isLoading || isSubmitting || !selectedUserId}
          onClick={() => void handleLogin()}
        >
          {isSubmitting ? '로그인 중…' : '데모 계정으로 로그인하기'}
        </button>
      </section>
    </div>
  )
}

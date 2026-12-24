import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { LABELS } from '../../constants/labels'
import { toLogin } from '../../constants/routes'
import { userService } from '../../services'
import type { User } from '../../types'
import styles from './LoginGate.module.css'

export interface LoginGateProps {
  children: ReactNode
  redirectTo?: string
  message?: string
  description?: string
  autoRedirect?: boolean
}

export function LoginGate({
  children,
  redirectTo,
  message = LABELS.LOGIN_REQUIRED,
  description = '아이디·이메일로 로그인하거나 회원가입하면 계속 이용할 수 있어요.',
  autoRedirect = false,
}: LoginGateProps) {
  const location = useLocation()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function checkSession() {
      try {
        const { data } = await userService.getMeOrNull()
        if (isMounted) setUser(data)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void checkSession()
    return () => {
      isMounted = false
    }
  }, [])

  const targetRedirect =
    redirectTo ?? `${location.pathname}${location.search}`
  const loginUrl = toLogin(targetRedirect)

  if (isLoading) {
    return (
      <div className={styles.wrapper} role="status" aria-live="polite">
        <div className={styles.card}>
          <div className={styles.loaderDots} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className={styles.description}>로그인 상태를 확인하고 있어요.</p>
        </div>
      </div>
    )
  }

  if (!user) {
    if (autoRedirect) {
      return <Navigate to={loginUrl} replace />
    }

    return (
      <div className={styles.wrapper}>
        <section className={styles.card} aria-labelledby="login-gate-title">
          {!userService.isEmailAuthConfigured() && (
            <span className={styles.badge}>{LABELS.DEMO_LOGIN}</span>
          )}
          <h1 className={styles.title} id="login-gate-title">
            {message}
          </h1>
          <p className={styles.description}>{description}</p>
          <Link className={styles.ctaLink} to={loginUrl}>
            {LABELS.LOGIN}
          </Link>
        </section>
      </div>
    )
  }

  return <>{children}</>
}

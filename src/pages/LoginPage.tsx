import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES } from '../constants/routes'
import { isApiError, userService } from '../services'
import type { User } from '../types'
import styles from './LoginPage.module.css'

type AuthMode = 'login' | 'signup'

interface SignupErrors {
  username?: string
  email?: string
  displayName?: string
  password?: string
  passwordConfirm?: string
  form?: string
  errorCode?: string
}

function extractErrorCode(error: unknown): string | undefined {
  if (!isApiError(error)) {
    return error instanceof Error ? `CLIENT_ERROR (${error.name})` : undefined
  }
  const details = error.details as
    | { supabaseCode?: string; httpStatus?: number }
    | undefined
  if (details?.supabaseCode) {
    return `${details.supabaseCode} (HTTP ${details.httpStatus ?? error.status})`
  }
  return `${error.code} (HTTP ${error.status})`
}

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{4,20}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_NICKNAME_LENGTH = 2
const MAX_NICKNAME_LENGTH = 20
const MIN_PASSWORD_LENGTH = 8
const RESEND_COOLDOWN_SECONDS = 60

function resolveSafeRedirect(rawRedirect: string | null): string {
  if (!rawRedirect) return ROUTES.MY
  if (!rawRedirect.startsWith('/') || rawRedirect.startsWith('//')) {
    return ROUTES.MY
  }
  if (rawRedirect.startsWith(ROUTES.LOGIN)) {
    return ROUTES.MY
  }
  return rawRedirect
}

interface WebmailProvider {
  label: string
  url: string
}

const WEBMAIL_PROVIDERS: Record<string, WebmailProvider> = {
  'gmail.com': { label: 'Gmail 바로 가기', url: 'https://mail.google.com/' },
  'googlemail.com': { label: 'Gmail 바로 가기', url: 'https://mail.google.com/' },
  'naver.com': { label: '네이버 메일 바로 가기', url: 'https://mail.naver.com/' },
  'daum.net': { label: '다음 메일 바로 가기', url: 'https://mail.daum.net/' },
  'hanmail.net': { label: '다음(한메일) 바로 가기', url: 'https://mail.daum.net/' },
  'kakao.com': { label: '카카오메일 바로 가기', url: 'https://mail.kakao.com/' },
  'nate.com': { label: '네이트 메일 바로 가기', url: 'https://mail3.nate.com/' },
  'outlook.com': { label: 'Outlook 바로 가기', url: 'https://outlook.live.com/mail/' },
  'outlook.kr': { label: 'Outlook 바로 가기', url: 'https://outlook.live.com/mail/' },
  'hotmail.com': { label: 'Outlook 바로 가기', url: 'https://outlook.live.com/mail/' },
  'live.com': { label: 'Outlook 바로 가기', url: 'https://outlook.live.com/mail/' },
  'msn.com': { label: 'Outlook 바로 가기', url: 'https://outlook.live.com/mail/' },
  'icloud.com': { label: 'iCloud 메일 바로 가기', url: 'https://www.icloud.com/mail' },
  'me.com': { label: 'iCloud 메일 바로 가기', url: 'https://www.icloud.com/mail' },
  'mac.com': { label: 'iCloud 메일 바로 가기', url: 'https://www.icloud.com/mail' },
  'yahoo.com': { label: 'Yahoo 메일 바로 가기', url: 'https://mail.yahoo.com/' },
  'yahoo.co.kr': { label: 'Yahoo 메일 바로 가기', url: 'https://mail.yahoo.com/' },
  'proton.me': { label: 'Proton Mail 바로 가기', url: 'https://mail.proton.me/' },
  'protonmail.com': { label: 'Proton Mail 바로 가기', url: 'https://mail.proton.me/' },
}

function resolveWebmailProvider(emailAddress: string): WebmailProvider | null {
  const atIndex = emailAddress.lastIndexOf('@')
  if (atIndex === -1) return null
  const domain = emailAddress.slice(atIndex + 1).trim().toLowerCase()
  if (!domain || !domain.includes('.')) return null

  const known = WEBMAIL_PROVIDERS[domain]
  if (known) return known

  if (domain.startsWith('g.')) {
    return { label: 'Gmail (학교/Google) 바로 가기', url: 'https://mail.google.com/' }
  }

  return {
    label: `${domain} 메일함 바로 가기`,
    url: `https://${domain}`,
  }
}

export function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirectTarget = resolveSafeRedirect(searchParams.get('redirectTo'))
  const hasCustomRedirect = redirectTarget !== ROUTES.MY
  const emailAuthEnabled = userService.isEmailAuthConfigured()

  const [mode, setMode] = useState<AuthMode>(() =>
    searchParams.get('mode') === 'signup' ? 'signup' : 'login',
  )
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [demoUsers, setDemoUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 로그인 입력 상태
  const [identifier, setIdentifier] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null)

  // 회원가입 입력 상태
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [showSignupPassword, setShowSignupPassword] = useState(false)
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)
  const [signupErrors, setSignupErrors] = useState<SignupErrors>({})

  // 이메일 인증 대기 상태
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [verifyError, setVerifyError] = useState('')
  const [verifyErrorCode, setVerifyErrorCode] = useState<string | undefined>(
    undefined,
  )
  const [resendMessage, setResendMessage] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)

  useEffect(() => {
    let isMounted = true

    async function loadAuthState() {
      try {
        const [{ data: users }, { data: me }] = await Promise.all([
          userService.getDemoUsers(),
          userService.getMeOrNull(),
        ])
        if (!isMounted) return
        setDemoUsers(users)
        setCurrentUser(me)
      } catch (loadError) {
        console.error('계정 정보를 불러오지 못했어요.', loadError)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadAuthState()
    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [resendCooldown])

  function handleModeChange(nextMode: AuthMode) {
    setMode(nextMode)
    setLoginError('')
    setUnconfirmedEmail(null)
    setSignupErrors({})
  }

  async function handleCredentialLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!identifier.trim()) {
      setLoginError('아이디 또는 이메일을 입력해 주세요.')
      return
    }
    if (!loginPassword) {
      setLoginError('비밀번호를 입력해 주세요.')
      return
    }

    setIsSubmitting(true)
    setLoginError('')
    setUnconfirmedEmail(null)
    try {
      await userService.loginWithCredentials({
        identifier,
        password: loginPassword,
      })
      navigate(redirectTarget, { replace: true })
    } catch (error) {
      if (isApiError(error)) {
        setLoginError(error.message)
        const details = error.details as
          | { code?: string; email?: string }
          | undefined
        if (details?.code === 'EMAIL_NOT_CONFIRMED' && details.email) {
          setUnconfirmedEmail(details.email)
        }
      } else {
        setLoginError('로그인하지 못했어요. 잠시 후 다시 시도해 주세요.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleQuickDemoLogin(userId: string) {
    setIsSubmitting(true)
    setLoginError('')
    setUnconfirmedEmail(null)
    try {
      await userService.loginDemo(userId)
      navigate(redirectTarget, { replace: true })
    } catch (error) {
      setLoginError(
        isApiError(error)
          ? error.message
          : '데모 로그인을 완료하지 못했어요.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function validateSignup(): SignupErrors {
    const errors: SignupErrors = {}
    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()
    const trimmedDisplayName = displayName.trim().replace(/\s+/g, ' ')

    if (!USERNAME_PATTERN.test(trimmedUsername)) {
      errors.username = '영문, 숫자, 밑줄(_)로 4~20자 입력해 주세요.'
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = '올바른 이메일 형식으로 입력해 주세요.'
    }
    if (
      trimmedDisplayName.length < MIN_NICKNAME_LENGTH ||
      trimmedDisplayName.length > MAX_NICKNAME_LENGTH
    ) {
      errors.displayName = `닉네임은 ${MIN_NICKNAME_LENGTH}~${MAX_NICKNAME_LENGTH}자로 입력해 주세요.`
    }
    if (signupPassword.length < MIN_PASSWORD_LENGTH) {
      errors.password = `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상 입력해 주세요.`
    } else if (!/[a-zA-Z]/.test(signupPassword) || !/\d/.test(signupPassword)) {
      errors.password = '영문과 숫자를 모두 포함해 주세요.'
    }
    if (!passwordConfirm) {
      errors.passwordConfirm = '비밀번호를 한 번 더 입력해 주세요.'
    } else if (signupPassword !== passwordConfirm) {
      errors.passwordConfirm = '비밀번호가 일치하지 않아요.'
    }

    return errors
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = validateSignup()
    if (Object.keys(errors).length > 0) {
      setSignupErrors(errors)
      return
    }

    setIsSubmitting(true)
    setSignupErrors({})
    try {
      const { data } = await userService.registerAccount({
        username,
        email,
        displayName,
        password: signupPassword,
      })

      if (data.requiresEmailConfirmation) {
        setPendingEmail(data.email)
        setVerifyError('')
        setVerifyErrorCode(undefined)
        setResendMessage('')
        setResendCooldown(RESEND_COOLDOWN_SECONDS)
        return
      }

      navigate(redirectTarget, { replace: true })
    } catch (error) {
      const message = isApiError(error)
        ? error.message
        : '인증 메일 전송 또는 회원가입을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.'
      const errorCode = extractErrorCode(error)

      if (message.includes('아이디')) {
        setSignupErrors({ username: message, errorCode })
      } else if (message.includes('이미 가입된 이메일')) {
        setSignupErrors({ email: message, errorCode })
      } else if (message.includes('닉네임')) {
        setSignupErrors({ displayName: message, errorCode })
      } else {
        setSignupErrors({ form: message, errorCode })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleCheckVerified() {
    setIsSubmitting(true)
    setVerifyError('')
    try {
      const { data: me } = await userService.getMeOrNull()
      if (me) {
        navigate(redirectTarget, { replace: true })
        return
      }
      setVerifyError(
        '아직 이메일 인증이 확인되지 않았어요. 메일의 인증 링크를 누른 뒤 다시 확인하거나 로그인해 주세요.',
      )
    } catch {
      setVerifyError('인증 상태를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResendEmail() {
    if (!pendingEmail || resendCooldown > 0) return

    setIsSubmitting(true)
    setVerifyError('')
    setVerifyErrorCode(undefined)
    setResendMessage('')
    try {
      await userService.resendVerificationEmail(pendingEmail)
      setResendMessage(
        '인증 메일을 다시 보냈어요. 스팸 메일함과 차단 목록도 함께 확인해 주세요.',
      )
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
    } catch (error) {
      setVerifyError(
        isApiError(error)
          ? error.message
          : '인증 메일을 다시 보내지 못했어요. 잠시 후 시도해 주세요.',
      )
      setVerifyErrorCode(extractErrorCode(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleLogout() {
    setIsSubmitting(true)
    setLoginError('')
    try {
      await userService.logout()
      setCurrentUser(null)
    } catch {
      setLoginError('로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function clearSignupFieldError(field: keyof SignupErrors) {
    if (!signupErrors[field] && !signupErrors.form && !signupErrors.errorCode) {
      return
    }
    setSignupErrors((prev) => ({
      ...prev,
      [field]: undefined,
      form: undefined,
      errorCode: undefined,
    }))
  }

  if (pendingEmail) {
    const webmail = resolveWebmailProvider(pendingEmail)

    return (
      <div className={styles.page}>
        <section className={styles.card} aria-labelledby="verify-title">
          <div className={styles.badgeRow}>
            <span className={styles.verifiedBadge}>이메일 인증 진행 중</span>
          </div>

          <h1 className={styles.title} id="verify-title">
            메일함의 인증 링크를 눌러 주세요
          </h1>
          <p className={styles.description}>
            <strong>{pendingEmail}</strong> 주소로 인증 메일을 보냈어요. 메일 안에 있는{' '}
            <strong>인증 링크를 클릭</strong>하면 회원가입과 이메일 인증이 완료돼요.
          </p>

          <div className={styles.senderBox}>
            <span
              className="material-symbols-rounded material-symbols-rounded--md"
              aria-hidden="true"
            >
              mail
            </span>
            <div className={styles.senderText}>
              <p>
                발신자: <strong>Supabase Auth &lt;noreply@mail.app.supabase.io&gt;</strong>
              </p>
              <p>
                메일이 보이지 않으면 <strong>스팸 메일함</strong>이나{' '}
                <strong>수신 차단 설정</strong>을 꼭 확인해 주세요.
              </p>
            </div>
          </div>

          <div className={styles.verifyPanel}>
            {verifyError && (
              <div className={styles.errorBlock} role="alert">
                <p className={styles.error}>{verifyError}</p>
                {verifyErrorCode && (
                  <p className={`${styles.errorCode} bj-tabular-nums`}>
                    오류 코드: {verifyErrorCode}
                  </p>
                )}
              </div>
            )}
            {resendMessage && (
              <p className={styles.successText} role="status">
                {resendMessage}
              </p>
            )}

            {webmail && (
              <a
                className={styles.webmailButton}
                href={webmail.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span
                  className="material-symbols-rounded material-symbols-rounded--md"
                  aria-hidden="true"
                >
                  open_in_new
                </span>
                <span>{webmail.label}</span>
              </a>
            )}

            <button
              className={styles.secondaryButton}
              type="button"
              disabled={isSubmitting}
              onClick={() => void handleCheckVerified()}
            >
              {isSubmitting ? '확인 중…' : '메일 링크 눌렀어요 (인증 확인)'}
            </button>

            <div className={styles.verifyActions}>
              <button
                type="button"
                className={`${styles.secondaryButton} bj-tabular-nums`}
                disabled={isSubmitting || resendCooldown > 0}
                onClick={() => void handleResendEmail()}
              >
                {resendCooldown > 0
                  ? `인증 메일 다시 보내기 (${resendCooldown}초)`
                  : '인증 메일 다시 보내기'}
              </button>
              <button
                type="button"
                className={styles.ghostButton}
                onClick={() => {
                  setPendingEmail(null)
                  setMode('login')
                }}
              >
                로그인 화면으로 돌아가기
              </button>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <section className={styles.card} aria-labelledby="login-title">
        <div className={styles.badgeRow}>
          {emailAuthEnabled ? (
            <span className={styles.verifiedBadge}>실제 이메일 인증 연동</span>
          ) : (
            <span className={styles.badge}>{LABELS.DEMO_LOGIN}</span>
          )}
          <span className={styles.demoDataBadge}>빠른 시연 로그인 지원</span>
        </div>

        <h1 className={styles.title} id="login-title">
          {mode === 'login' ? '밥잘알 로그인' : '밥잘알 회원가입'}
        </h1>
        <p className={styles.description}>
          {mode === 'login'
            ? '아이디 또는 이메일로 로그인해 찜한 식당과 후기를 관리해요.'
            : emailAuthEnabled
              ? '아이디, 이메일, 비밀번호를 입력하면 입력한 이메일로 인증 메일이 발송돼요.'
              : '아이디, 이메일, 비밀번호를 입력해 계정을 만들고 바로 시작해요.'}
        </p>

        {!isLoading && currentUser && (
          <div className={styles.sessionBanner} role="status">
            <div className={styles.sessionInfo}>
              <strong>{currentUser.displayName}님으로 로그인 중이에요</strong>
              <span>계속 이용하거나 로그아웃 후 다른 계정으로 전환할 수 있어요.</span>
            </div>
            <div className={styles.sessionActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => navigate(redirectTarget)}
              >
                {hasCustomRedirect ? '이전 화면으로 가기' : '마이페이지로 가기'}
              </button>
              <button
                type="button"
                className={styles.ghostButton}
                disabled={isSubmitting}
                onClick={() => void handleLogout()}
              >
                로그아웃
              </button>
            </div>
          </div>
        )}

        <div className={styles.tabs} role="tablist" aria-label="로그인 및 회원가입 전환">
          <button
            type="button"
            role="tab"
            id="tab-login"
            aria-selected={mode === 'login'}
            aria-controls="panel-login"
            className={`${styles.tabButton}${mode === 'login' ? ` ${styles.tabActive}` : ''}`}
            onClick={() => handleModeChange('login')}
          >
            로그인
          </button>
          <button
            type="button"
            role="tab"
            id="tab-signup"
            aria-selected={mode === 'signup'}
            aria-controls="panel-signup"
            className={`${styles.tabButton}${mode === 'signup' ? ` ${styles.tabActive}` : ''}`}
            onClick={() => handleModeChange('signup')}
          >
            회원가입
          </button>
        </div>

        {mode === 'login' ? (
          <div
            id="panel-login"
            role="tabpanel"
            aria-labelledby="tab-login"
            className={styles.panelBody}
          >
            <form
              className={styles.form}
              onSubmit={(event) => void handleCredentialLogin(event)}
              noValidate
            >
              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="login-identifier">
                  아이디 또는 이메일
                </label>
                <input
                  id="login-identifier"
                  name="identifier"
                  type="text"
                  className={`${styles.input}${loginError ? ` ${styles.inputError}` : ''}`}
                  value={identifier}
                  placeholder="아이디 또는 이메일을 입력해 주세요"
                  autoComplete="username"
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setIdentifier(event.currentTarget.value)
                    if (loginError) setLoginError('')
                    if (unconfirmedEmail) setUnconfirmedEmail(null)
                  }}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="login-password">
                  비밀번호
                </label>
                <div className={styles.passwordWrapper}>
                  <input
                    id="login-password"
                    name="password"
                    type={showLoginPassword ? 'text' : 'password'}
                    className={`${styles.input} ${styles.passwordInput}${loginError ? ` ${styles.inputError}` : ''}`}
                    value={loginPassword}
                    placeholder="비밀번호를 입력해 주세요"
                    autoComplete="current-password"
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setLoginPassword(event.currentTarget.value)
                      if (loginError) setLoginError('')
                    }}
                  />
                  <button
                    type="button"
                    className={styles.visibilityButton}
                    aria-label={
                      showLoginPassword ? '비밀번호 숨기기' : '비밀번호 보기'
                    }
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                  >
                    <span
                      className="material-symbols-rounded material-symbols-rounded--md"
                      aria-hidden="true"
                    >
                      {showLoginPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {loginError && (
                <div className={styles.errorBlock} role="alert">
                  <p className={styles.error}>{loginError}</p>
                  {unconfirmedEmail && (
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      onClick={() => {
                        setPendingEmail(unconfirmedEmail)
                        setVerifyError('')
                        setResendMessage('')
                      }}
                    >
                      인증 메일 안내 / 다시 보내기
                    </button>
                  )}
                </div>
              )}

              <button
                className={styles.submitButton}
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? '로그인 중…' : '로그인하기'}
              </button>
            </form>

            {demoUsers.length > 0 && (
              <div className={styles.demoSection}>
                <div className={styles.divider}>
                  <span>또는 빠른 시연 계정으로 체험</span>
                </div>
                <div className={styles.demoGrid}>
                  {demoUsers.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      className={styles.demoAccountButton}
                      disabled={isSubmitting}
                      onClick={() => void handleQuickDemoLogin(user.id)}
                    >
                      <span
                        className="material-symbols-rounded material-symbols-rounded--sm"
                        aria-hidden="true"
                      >
                        person
                      </span>
                      <span>{user.displayName}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className={styles.switchPrompt}>
              아직 계정이 없나요?{' '}
              <button
                type="button"
                className={styles.inlineLink}
                onClick={() => handleModeChange('signup')}
              >
                회원가입하기
              </button>
            </p>
          </div>
        ) : (
          <form
            id="panel-signup"
            role="tabpanel"
            aria-labelledby="tab-signup"
            className={styles.form}
            onSubmit={(event) => void handleSignup(event)}
            noValidate
          >
            <div className={styles.noticeBox}>
              <span
                className="material-symbols-rounded material-symbols-rounded--md"
                aria-hidden="true"
              >
                mark_email_read
              </span>
              <p>
                {emailAuthEnabled
                  ? '가입 시 Supabase Auth <noreply@mail.app.supabase.io>로 인증 링크 메일이 발송돼요. 메일이 안 보이면 스팸 메일함이나 차단을 확인해 주세요.'
                  : '현재 이메일 서버가 연결되지 않아 브라우저에 시연용으로 저장돼요.'}
              </p>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="signup-username">
                아이디
              </label>
              <input
                id="signup-username"
                name="username"
                type="text"
                className={`${styles.input}${signupErrors.username ? ` ${styles.inputError}` : ''}`}
                value={username}
                maxLength={20}
                placeholder="영문, 숫자, 밑줄(_) 4~20자"
                autoComplete="username"
                aria-invalid={Boolean(signupErrors.username)}
                disabled={isSubmitting}
                onChange={(event) => {
                  setUsername(event.currentTarget.value)
                  clearSignupFieldError('username')
                }}
              />
              {signupErrors.username && (
                <p className={styles.error} role="alert">
                  {signupErrors.username}
                </p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="signup-email">
                이메일
              </label>
              <input
                id="signup-email"
                name="email"
                type="email"
                className={`${styles.input}${signupErrors.email ? ` ${styles.inputError}` : ''}`}
                value={email}
                placeholder="example@company.com"
                autoComplete="email"
                aria-invalid={Boolean(signupErrors.email)}
                disabled={isSubmitting}
                onChange={(event) => {
                  setEmail(event.currentTarget.value)
                  clearSignupFieldError('email')
                }}
              />
              {signupErrors.email && (
                <p className={styles.error} role="alert">
                  {signupErrors.email}
                </p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.labelRow}>
                <label className={styles.label} htmlFor="signup-display-name">
                  닉네임
                </label>
                <span className={`${styles.charCount} bj-tabular-nums`}>
                  {displayName.trim().length}/{MAX_NICKNAME_LENGTH}
                </span>
              </div>
              <input
                id="signup-display-name"
                name="displayName"
                type="text"
                className={`${styles.input}${signupErrors.displayName ? ` ${styles.inputError}` : ''}`}
                value={displayName}
                maxLength={MAX_NICKNAME_LENGTH}
                placeholder="후기에 표시될 이름 (2~20자)"
                autoComplete="nickname"
                aria-invalid={Boolean(signupErrors.displayName)}
                disabled={isSubmitting}
                onChange={(event) => {
                  setDisplayName(event.currentTarget.value)
                  clearSignupFieldError('displayName')
                }}
              />
              {signupErrors.displayName && (
                <p className={styles.error} role="alert">
                  {signupErrors.displayName}
                </p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="signup-password">
                비밀번호
              </label>
              <div className={styles.passwordWrapper}>
                <input
                  id="signup-password"
                  name="password"
                  type={showSignupPassword ? 'text' : 'password'}
                  className={`${styles.input} ${styles.passwordInput}${signupErrors.password ? ` ${styles.inputError}` : ''}`}
                  value={signupPassword}
                  maxLength={64}
                  placeholder="영문·숫자 포함 8자 이상"
                  autoComplete="new-password"
                  aria-invalid={Boolean(signupErrors.password)}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setSignupPassword(event.currentTarget.value)
                    clearSignupFieldError('password')
                  }}
                />
                <button
                  type="button"
                  className={styles.visibilityButton}
                  aria-label={
                    showSignupPassword ? '비밀번호 숨기기' : '비밀번호 보기'
                  }
                  onClick={() => setShowSignupPassword((prev) => !prev)}
                >
                  <span
                    className="material-symbols-rounded material-symbols-rounded--md"
                    aria-hidden="true"
                  >
                    {showSignupPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {signupErrors.password && (
                <p className={styles.error} role="alert">
                  {signupErrors.password}
                </p>
              )}
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label} htmlFor="signup-password-confirm">
                비밀번호 확인
              </label>
              <div className={styles.passwordWrapper}>
                <input
                  id="signup-password-confirm"
                  name="passwordConfirm"
                  type={showPasswordConfirm ? 'text' : 'password'}
                  className={`${styles.input} ${styles.passwordInput}${signupErrors.passwordConfirm ? ` ${styles.inputError}` : ''}`}
                  value={passwordConfirm}
                  maxLength={64}
                  placeholder="비밀번호를 한 번 더 입력해 주세요"
                  autoComplete="new-password"
                  aria-invalid={Boolean(signupErrors.passwordConfirm)}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setPasswordConfirm(event.currentTarget.value)
                    clearSignupFieldError('passwordConfirm')
                  }}
                />
                <button
                  type="button"
                  className={styles.visibilityButton}
                  aria-label={
                    showPasswordConfirm
                      ? '비밀번호 확인 숨기기'
                      : '비밀번호 확인 보기'
                  }
                  onClick={() => setShowPasswordConfirm((prev) => !prev)}
                >
                  <span
                    className="material-symbols-rounded material-symbols-rounded--md"
                    aria-hidden="true"
                  >
                    {showPasswordConfirm ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {signupErrors.passwordConfirm && (
                <p className={styles.error} role="alert">
                  {signupErrors.passwordConfirm}
                </p>
              )}
            </div>

            {signupErrors.form && (
              <div className={styles.errorBlock} role="alert">
                <p className={styles.error}>{signupErrors.form}</p>
                {signupErrors.errorCode && (
                  <p className={`${styles.errorCode} bj-tabular-nums`}>
                    오류 코드: {signupErrors.errorCode}
                  </p>
                )}
              </div>
            )}

            <button
              className={styles.submitButton}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? '인증 메일 보내는 중…' : '인증 메일 받고 회원가입하기'}
            </button>

            <p className={styles.switchPrompt}>
              이미 계정이 있나요?{' '}
              <button
                type="button"
                className={styles.inlineLink}
                onClick={() => handleModeChange('login')}
              >
                로그인하기
              </button>
            </p>
          </form>
        )}
      </section>
    </div>
  )
}

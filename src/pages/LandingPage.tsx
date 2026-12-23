import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { SearchBar } from '../components/common/SearchBar'
import { LABELS } from '../constants/labels'
import { ROUTES } from '../constants/routes'
import { BestReviewers } from '../features/reviews/BestReviewers'
import { preRegistrationService } from '../services'
import type { LandingVariant } from '../types'
import { serializeRestaurantQuery } from '../utils/filters'
import styles from './LandingPage.module.css'

const LANDING_COPY = {
  A: {
    eyebrow: '직장인 점심 고민 해결사',
    title: <>오늘 <span className={styles.titleHighlight}>점심</span>,<br />뭐 먹지?</>,
    description: '회사 근처 식당을 가격·거리·조건까지 비교하고 3분 만에 결정해요.',
    benefits: [
      { number: '01', title: '가격과 거리를 한눈에', description: '회사에서 가까운 식당과 대표 메뉴 가격을 함께 확인해요.' },
      { number: '02', title: '우리 팀 조건에 딱 맞게', description: '예산, 인원, 혼밥 여부까지 필요한 조건으로 찾아요.' },
      { number: '03', title: '후기까지 보고 안심', description: '점심 적합도와 실제 이용 후기를 보고 골라요.' },
    ],
  },
  B: {
    eyebrow: '점심 메뉴 선택, 이제 가볍게',
    title: <>메뉴 고민은 짧게,<br />점심은 맛있게.</>,
    description: '매일 반복되는 점심 고민, 밥잘알이 회사 근처 맛집부터 비교까지 도와드릴게요.',
    benefits: [
      { number: '01', title: '회사 근처부터 빠르게', description: '내 회사 주변 1km 안에서 점심 후보를 모아봐요.' },
      { number: '02', title: '먹고 싶은 조건으로', description: '가격, 음식 종류, 인원에 맞는 식당만 골라봐요.' },
      { number: '03', title: '여럿이 함께 비교', description: '후보를 나란히 비교하면 메뉴 결정이 쉬워져요.' },
    ],
  },
} satisfies Record<LandingVariant, {
  eyebrow: string
  title: ReactNode
  description: string
  benefits: { number: string; title: string; description: string }[]
}>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LandingPage() {
  const { search } = useLocation()
  const navigate = useNavigate()
  const variant: LandingVariant = new URLSearchParams(search).get('variant') === 'B' ? 'B' : 'A'
  const copy = LANDING_COPY[variant]
  const [keyword, setKeyword] = useState('')
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)

  function handleSearch(value: string) {
    const query = serializeRestaurantQuery({ q: value })
    navigate(query ? `${ROUTES.RESTAURANTS}?${query}` : ROUTES.RESTAURANTS)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalizedEmail = email.trim()

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setEmailError('이메일을 다시 확인해 주세요.')
      setIsSubmitted(false)
      return
    }

    await preRegistrationService.submitDemo(variant)
    setEmailError('')
    setIsSubmitted(true)
  }

  return (
    <div className={`${styles.page} ${variant === 'B' ? styles.variantB : ''}`}>
      <nav className={styles.variantPicker} aria-label="랜딩 버전 선택">
        <span className={styles.variantLabel}>랜딩 미리보기</span>
        {(['A', 'B'] as const).map((item) => (
          <Link
            key={item}
            className={`${styles.variantLink}${variant === item ? ` ${styles.variantActive}` : ''}`}
            to={item === 'A' ? ROUTES.LANDING : `${ROUTES.LANDING}?variant=B`}
            aria-current={variant === item ? 'page' : undefined}
          >
            버전 {item}
          </Link>
        ))}
      </nav>

      <section className={styles.hero} aria-labelledby="landing-title">
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            {copy.eyebrow}
          </span>
          <h1 className={styles.title} id="landing-title">{copy.title}</h1>
          <p className={styles.description}>{copy.description}</p>
          <div className={styles.heroActions}>
            <SearchBar
              value={keyword}
              onChange={setKeyword}
              onSubmit={handleSearch}
            />
            <button
              className={styles.primaryButton}
              type="button"
              onClick={() => navigate(ROUTES.LOCATION)}
            >
              1km 맛집 바로 보기
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <a className={styles.preorderLink} href="#preorder">사전예약 체험하기</a>
        </div>

        <div className={styles.preview} aria-label="밥잘알 맛집 비교 예시">
          <div className={styles.previewTop}>
            <div>
              <span className={styles.previewCaption}>오늘의 점심 후보</span>
              <strong className={styles.previewLocation}>을지로입구 · 반경 1km</strong>
            </div>
            <span className={styles.previewBadge}>2곳 추천</span>
          </div>
          <article className={styles.restaurantCard}>
            <div className={styles.restaurantIcon} aria-hidden="true">🍲</div>
            <div className={styles.restaurantInfo}>
              <strong>든든한 김치찌개</strong>
              <span>한식 · 혼밥 가능 · 420m</span>
            </div>
            <strong className={styles.price}>9,000원</strong>
          </article>
          <article className={styles.restaurantCard}>
            <div className={`${styles.restaurantIcon} ${styles.noodleIcon}`} aria-hidden="true">🍜</div>
            <div className={styles.restaurantInfo}>
              <strong>오늘의 국수집</strong>
              <span>분식 · 4인 테이블 · 510m</span>
            </div>
            <strong className={styles.price}>8,500원</strong>
          </article>
          <div className={styles.compareHint}>
            <span className={styles.compareCheck} aria-hidden="true">✓</span>
            가격과 거리, 한 번에 비교해요
          </div>
          <span className={styles.demoBadge}>{LABELS.DEMO_DATA}</span>
        </div>
      </section>

      <section className={styles.benefitsSection} aria-labelledby="benefits-title">
        <div className={styles.sectionHeading}>
          <span className={styles.sectionEyebrow}>WHY 밥잘알</span>
          <h2 id="benefits-title">점심 결정이 쉬워지는 이유</h2>
        </div>
        <div className={styles.benefits}>
          {copy.benefits.map((benefit) => (
            <article className={styles.benefitCard} key={benefit.number}>
              <span className={styles.benefitNumber}>{benefit.number}</span>
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <BestReviewers />

      <section className={styles.preorder} id="preorder" aria-labelledby="preorder-title">
        <div className={styles.preorderCopy}>
          <span className={styles.sectionEyebrow}>COMING SOON</span>
          <h2 id="preorder-title">점심 고민 없는 하루,<br />먼저 만나보세요.</h2>
          <p>사전예약이 어떻게 진행되는지 미리 체험해 보세요.</p>
        </div>
        <form className={styles.preorderForm} onSubmit={handleSubmit} noValidate>
          <label className={styles.srOnly} htmlFor="preorder-email">이메일 주소</label>
          <div className={styles.formRow}>
            <input
              className={`${styles.emailInput}${emailError ? ` ${styles.emailInvalid}` : ''}`}
              id="preorder-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="이메일 주소를 입력해 주세요"
              value={email}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'preorder-error' : undefined}
              onChange={(event) => {
                setEmail(event.currentTarget.value)
                setEmailError('')
                setIsSubmitted(false)
              }}
            />
            <button className={styles.submitButton} type="submit">
              가상 사전예약하기
            </button>
          </div>
          {emailError && <p className={styles.errorMessage} id="preorder-error" role="alert">{emailError}</p>}
          {isSubmitted && <p className={styles.successMessage} role="status">예약됐어요. 시연용 접수라 이메일은 저장되지 않았어요.</p>}
          <p className={styles.privacyNote}>{LABELS.DEMO_PRE_REGISTRATION}</p>
        </form>
      </section>
    </div>
  )
}

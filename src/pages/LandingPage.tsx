import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { SearchBar } from '../components/common/SearchBar'
import { LABELS } from '../constants/labels'
import { ROUTES, toRestaurantDetail } from '../constants/routes'
import { withCompany } from '../features/location/companyQuery'
import { resolveCompany } from '../features/restaurants/resolveCompany'
import { formatCategory } from '../features/map/format'
import { preRegistrationService, restaurantService } from '../services'
import type { Company, LandingVariant, RestaurantCard } from '../types'
import { formatDistanceM } from '../utils/distance'
import { formatPriceKRW, serializeRestaurantQuery } from '../utils/filters'
import styles from './LandingPage.module.css'

const EMAIL_PATTERN = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i
const BENEFITS = [
  {
    number: '01',
    title: '회사 위치 기준',
    description: '회사 반경 1km 안의 점심 식당을 찾아요.',
  },
  {
    number: '02',
    title: '조건별 필터링',
    description: '가격·인원·혼밥·좌석 조건으로 빠르게 골라요.',
  },
  {
    number: '03',
    title: '2~3곳 나란히 비교',
    description: '거리와 가격, 점심 적합도를 한눈에 비교해요.',
  },
] as const

export function LandingPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const variant: LandingVariant = searchParams.get('variant')?.toUpperCase() === 'B' ? 'B' : 'A'
  const companyId = searchParams.get('companyId') ?? undefined
  const [keyword, setKeyword] = useState('')
  const [company, setCompany] = useState<Company | null>(null)
  const [restaurants, setRestaurants] = useState<RestaurantCard[]>([])
  const [isPreviewLoading, setIsPreviewLoading] = useState(true)
  const [previewError, setPreviewError] = useState(false)
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [reservationStatus, setReservationStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function loadPreview() {
      setIsPreviewLoading(true)
      setPreviewError(false)
      try {
        const selectedCompany = await resolveCompany(companyId)
        const { data } = await restaurantService.getAll({
          companyId: selectedCompany.id,
          page: 1,
          limit: 2,
        })
        if (isMounted) {
          setCompany(selectedCompany)
          setRestaurants(data)
        }
      } catch (error) {
        console.error('랜딩 예시 식당을 불러오지 못했어요.', error)
        if (isMounted) setPreviewError(true)
      } finally {
        if (isMounted) setIsPreviewLoading(false)
      }
    }

    void loadPreview()
    return () => {
      isMounted = false
    }
  }, [companyId])

  function handleSearch(value: string) {
    const params = new URLSearchParams(serializeRestaurantQuery({ q: value }))
    if (company) params.set('companyId', company.id)
    const query = params.toString()
    navigate(query ? `${ROUTES.RESTAURANTS}?${query}` : ROUTES.RESTAURANTS)
  }

  function handleVariantChange(nextVariant: LandingVariant) {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('variant', nextVariant)
    setSearchParams(nextParams)
  }

  async function handleReservation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setEmailError('')
    setReservationStatus('')

    const normalizedEmail = email.trim()
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setEmailError('이메일을 다시 확인해 주세요.')
      return
    }

    setIsSubmitting(true)
    try {
      await preRegistrationService.submitDemo(variant)
      setReservationStatus('예약됐어요. 시연용 접수이며 이메일은 저장되지 않았어요.')
    } catch (error) {
      console.error('가상 사전예약을 접수하지 못했어요.', error)
      setEmailError('예약을 접수하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const headline = variant === 'A'
    ? <>3분 만에 결정하는 <span>점심</span>, 밥잘알</>
    : <>오늘 <span>점심</span>, 고민은 3분이면 충분해요</>

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <section className={styles.hero} aria-labelledby="landing-title">
          <div className={styles.heroCopy}>
            <div className={styles.variantPicker} aria-label="랜딩 문구 비교">
              <span>랜딩 문구</span>
              {(['A', 'B'] as const).map((item) => (
                <button
                  className={variant === item ? styles.activeVariant : ''}
                  type="button"
                  key={item}
                  aria-pressed={variant === item}
                  onClick={() => handleVariantChange(item)}
                >
                  {item}안
                </button>
              ))}
            </div>
            <p className={styles.eyebrow}>오늘 점심, 뭐 먹지?</p>
            <h1 className={styles.title} id="landing-title">{headline}</h1>
            <p className={styles.subtitle}>
              {variant === 'A'
                ? '회사 반경 1km 안의 식당을 가격·거리·혼밥·좌석 조건으로 빠르게 비교해요.'
                : '회사 근처 식당을 한눈에 살펴보고, 내 점심에 꼭 맞는 곳을 골라보세요.'}
            </p>
            <div className={styles.searchActions}>
              <SearchBar
                value={keyword}
                onChange={setKeyword}
                onSubmit={handleSearch}
                placeholder="김치찌개, 돈까스, 회사 근처 검색"
              />
              <button
                className={styles.cta}
                type="button"
                onClick={() => navigate(ROUTES.LOCATION)}
              >
                1km 맛집 바로 보기
              </button>
            </div>
            <button
              className={styles.locationLink}
              type="button"
              onClick={() => navigate(ROUTES.LOCATION)}
            >
              회사 위치 설정
              {company && <span>{company.name}</span>}
            </button>
          </div>

          <aside className={styles.preview} aria-label="회사 근처 추천 식당 예시">
            <div className={styles.previewHeader}>
              <div>
                <p className={styles.previewEyebrow}>회사 근처 점심 후보</p>
                <h2>{company?.name ?? '회사 위치를 불러오고 있어요'}</h2>
              </div>
              {company && (
                <span className={styles.demoBadge}>
                  {company.isDemo ? LABELS.DEMO_DATA : '© OpenStreetMap'}
                </span>
              )}
            </div>
            {isPreviewLoading && <p className={styles.previewMessage}>식당을 불러오고 있어요.</p>}
            {previewError && (
              <div className={styles.previewMessage} role="alert">
                예시 식당을 불러오지 못했어요. 잠시 후 다시 확인해 주세요.
              </div>
            )}
            {!isPreviewLoading && !previewError && restaurants.length === 0 && (
              <p className={styles.previewMessage}>주변 식당 예시가 아직 없어요.</p>
            )}
            {!isPreviewLoading && !previewError && restaurants.map((restaurant) => (
              <Link
                className={styles.restaurantCard}
                key={restaurant.id}
                to={company ? withCompany(toRestaurantDetail(restaurant.id), company.id) : toRestaurantDetail(restaurant.id)}
              >
                <div className={styles.restaurantHeading}>
                  <h3>{restaurant.name}</h3>
                  <span className={styles.rating}>
                    {restaurant.score === null ? '평가 부족' : `적합도 ${restaurant.score}점`}
                  </span>
                </div>
                <p className={styles.restaurantMeta}>
                  {formatCategory(restaurant.category)} · {formatDistanceM(restaurant.distanceM)}
                  {' · '}{formatPriceKRW(restaurant.priceKRW)}
                </p>
                <p className={styles.restaurantFeatures}>
                  {restaurant.soloFriendly === true ? '혼밥 가능' : '혼밥 미확인'}
                  {' · '}
                  {restaurant.hasRoom === true ? '룸 있음' : '좌석 정보 확인'}
                </p>
              </Link>
            ))}
            <Link
              className={styles.allRestaurantsLink}
              to={company ? withCompany(ROUTES.RESTAURANTS, company.id) : ROUTES.RESTAURANTS}
            >
              맛집 목록 더 보기
              <span aria-hidden="true">→</span>
            </Link>
          </aside>
        </section>

        <section className={styles.benefits} aria-labelledby="benefits-title">
          <div className={styles.sectionHeading}>
            <p className={styles.eyebrow}>LUNCH, MADE SIMPLE</p>
            <h2 id="benefits-title">이렇게 찾으면 3분이면 충분해요</h2>
          </div>
          <div className={styles.benefitGrid}>
            {BENEFITS.map((benefit) => (
              <article className={styles.benefitCard} key={benefit.number}>
                <span>{benefit.number}</span>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.reservation} aria-labelledby="reservation-title">
          <div className={styles.reservationCopy}>
            <p className={styles.eyebrow}>COMING SOON</p>
            <h2 id="reservation-title">
              {variant === 'A' ? '정식 오픈 소식을 먼저 받아보세요' : '다음 점심 고민, 가장 먼저 덜어드릴게요'}
            </h2>
            <p>{LABELS.DEMO_PRE_REGISTRATION}</p>
          </div>
          <form className={styles.reservationForm} noValidate onSubmit={(event) => void handleReservation(event)}>
            <label className={styles.srOnly} htmlFor="reservation-email">회사 이메일</label>
            <input
              className={emailError ? styles.emailInputError : styles.emailInput}
              id="reservation-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="회사 이메일 입력 (시연용)"
              value={email}
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? 'reservation-feedback' : undefined}
              onChange={(event) => {
                setEmail(event.currentTarget.value)
                setEmailError('')
                setReservationStatus('')
              }}
            />
            <button className={styles.reservationButton} type="submit" disabled={isSubmitting}>
              {isSubmitting ? '접수 중…' : '가상 사전예약 접수하기'}
            </button>
            {emailError && <p className={styles.formError} id="reservation-feedback" role="alert">{emailError}</p>}
            {reservationStatus && <p className={styles.formSuccess} role="status">{reservationStatus}</p>}
          </form>
        </section>
      </div>
    </div>
  )
}

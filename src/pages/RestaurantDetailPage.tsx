import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { CATEGORY_LABELS, LABELS, POLICY_LABELS } from '../constants/labels'
import { ROUTES, toLogin, toReviewNew } from '../constants/routes'
import { COMPANY_ID_PARAM, withCompany } from '../features/location/companyQuery'
import { AuthorRiceBowl } from '../features/reviews/AuthorRiceBowl'
import { HelpfulButton } from '../features/reviews/HelpfulButton'
import { RiceBowlGuide } from '../features/reviews/RiceBowlGuide'
import { isApiError, restaurantService, reviewService, userService } from '../services'
import type { Id, RestaurantDetail, Review } from '../types'
import styles from './RestaurantDetailPage.module.css'

const REVIEW_PAGE_SIZE = 5
const formatPrice = (value: number | null) => value === null ? LABELS.PRICE_UNKNOWN : `${value.toLocaleString('ko-KR')}원`
const boolLabel = (value: boolean | null, yes: string, no: string) => value === null ? LABELS.UNKNOWN : value ? yes : no
const formatDate = (value: string) => new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul' }).format(new Date(value))

type DetailState = { status: 'loading' } | { status: 'ready'; detail: RestaurantDetail } | { status: 'notFound' | 'error' }

export function RestaurantDetailPage() {
  const { id } = useParams()
  const [query] = useSearchParams()
  const companyId = query.get(COMPANY_ID_PARAM) ?? undefined
  return <DetailContent key={JSON.stringify([id, companyId])} id={id} companyId={companyId} />
}

function DetailContent({ id, companyId }: { id?: Id; companyId?: Id }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [state, setState] = useState<DetailState>({ status: 'loading' })
  const [retry, setRetry] = useState(0)
  const [favorite, setFavorite] = useState(false)
  const [favoriteReady, setFavoriteReady] = useState(false)
  const [working, setWorking] = useState(false)
  const [feedback, setFeedback] = useState('')
  const listPath = companyId ? withCompany(ROUTES.RESTAURANTS, companyId) : ROUTES.RESTAURANTS

  useEffect(() => {
    let active = true
    if (!id) return
    restaurantService.getById(id, companyId).then(({ data }) => {
      if (active) setState({ status: 'ready', detail: data })
    }).catch((error: unknown) => {
      if (active) setState({ status: isApiError(error) && error.status === 404 ? 'notFound' : 'error' })
    })
    userService.getFavoriteIds().then(({ data }) => {
      if (active) { setFavorite(data.includes(id)); setFavoriteReady(true) }
    }).catch(() => { if (active) setFeedback('찜 상태를 불러오지 못했어요. 다시 시도해 주세요.') })
    return () => { active = false }
  }, [id, companyId, retry])

  function goBack() {
    if (location.key !== 'default') navigate(-1)
    else navigate(listPath, { replace: true })
  }

  function reload() {
    setState({ status: 'loading' }); setFavoriteReady(false); setFeedback(''); setRetry(value => value + 1)
  }

  async function toggleFavorite() {
    if (!id || working) return
    setWorking(true); setFeedback('')
    try {
      const { data: user } = await userService.getMeOrNull()
      if (!user) { navigate(toLogin(location.pathname + location.search)); return }
      const { data: ids } = await userService.getFavoriteIds()
      if (ids.includes(id)) {
        await userService.removeFavorite(id)
        setFavorite(false); setFeedback('찜 목록에서 삭제했어요.')
      } else {
        await userService.addFavorite(id)
        setFavorite(true); setFeedback(LABELS.TOAST_FAVORITE_ADDED)
      }
      setFavoriteReady(true)
    } catch (error: unknown) {
      if (isApiError(error) && error.status === 401) navigate(toLogin(location.pathname + location.search))
      else setFeedback('찜 상태를 변경하지 못했어요. 다시 시도해 주세요.')
    } finally { setWorking(false) }
  }

  async function writeReview() {
    if (!id || working) return
    setWorking(true); setFeedback('')
    try {
      const { data: user } = await userService.getMeOrNull()
      const target = toReviewNew(id)
      navigate(user ? target : toLogin(target))
    } catch { setFeedback('로그인 상태를 확인하지 못했어요. 다시 시도해 주세요.') }
    finally { setWorking(false) }
  }

  const detail = state.status === 'ready' ? state.detail : null
  return (
    <article className={styles.page}>
      <div className={styles.topbar}>
        <button type="button" className={styles.iconButton} onClick={goBack} aria-label="뒤로 가기"><span aria-hidden="true" className={styles.icon}>arrow_back</span></button>
        <span className={styles.topTitle}>식당 상세</span>
        {detail && <button type="button" className={`${styles.iconButton} ${favorite ? styles.favorite : ''}`} onClick={toggleFavorite} disabled={working} aria-label={favoriteReady && favorite ? '찜 해제' : '찜 등록'} aria-pressed={favoriteReady && favorite}><span aria-hidden="true" className={styles.icon}>favorite</span></button>}
      </div>
      {!id || state.status === 'notFound' ? <section className={styles.state} aria-label="식당 없음"><p className={styles.errorCode}>404</p><h1>{LABELS.NOT_FOUND_TITLE}</h1><p>식당이 없거나 주소가 잘못되었을 수 있어요.</p><Link className={styles.primary} to={ROUTES.LANDING}>{LABELS.GO_HOME}</Link></section>
        : state.status === 'loading' ? <div className={styles.state} role="status">식당 정보를 불러오는 중이에요.</div>
        : state.status === 'error' ? <section className={styles.state} role="alert"><h1>{LABELS.ERROR_TITLE}</h1><p>{LABELS.ERROR_DESCRIPTION}</p><button className={styles.secondary} type="button" onClick={reload}>{LABELS.RETRY}</button></section>
        : detail && <>
          <header className={styles.intro}>
            <h1>{detail.name}</h1>
            <p className={styles.meta}>{detail.category === null ? LABELS.UNKNOWN : CATEGORY_LABELS[detail.category]} · {detail.region} · {detail.distanceM === null ? LABELS.DISTANCE_UNKNOWN : `회사에서 ${detail.distanceM.toLocaleString('ko-KR')}m`}</p>
            <div className={styles.badges}>
              <span className={detail.score === null ? styles.mutedBadge : styles.ratingBadge}>{detail.score === null ? LABELS.RATING_INSUFFICIENT_DETAIL : `점심 적합도 ${detail.score}점 · 리뷰 ${detail.reviewCount}`}</span>
              {detail.isDemo && <span className={styles.demoBadge}>{LABELS.DEMO_DATA}</span>}
            </div>
            {!detail.isDemo && <p className={styles.meta}>자료 출처: © OpenStreetMap</p>}
            {feedback && <p className={styles.feedback} role="status">{feedback}</p>}
          </header>
          <div className={styles.sections}>
            <div className={styles.information}>
              <section className={styles.section} aria-labelledby="detail-menu-heading">
                <h2 id="detail-menu-heading">대표 메뉴</h2>
                {detail.menus.length === 0 ? <p className={styles.meta}>메뉴 정보 {LABELS.UNKNOWN}</p> : <ul className={styles.menuList}>{[...detail.menus].sort((a,b) => Number(b.isRepresentative) - Number(a.isRepresentative)).map(menu => <li key={menu.id}><span>{menu.name}{menu.isRepresentative && <span className={styles.meta}> (대표)</span>}</span><span className={styles.price}>{formatPrice(menu.priceKRW)}</span></li>)}</ul>}
                {detail.placeUrl && <a className={styles.placeLink} href={detail.placeUrl} target="_blank" rel="noreferrer">네이버 지도에서 메뉴 · 가격 보기 <span aria-hidden="true">↗</span></a>}
              </section>
              <section className={styles.section} aria-labelledby="detail-facilities-heading">
                <h2 id="detail-facilities-heading">좌석 · 편의시설</h2>
                <dl className={styles.facilities}>
                  <div><dt>혼밥</dt><dd className={detail.soloFriendly === true ? styles.positive : undefined}>{boolLabel(detail.soloFriendly, '가능', '불가능')}</dd></div>
                  <div><dt>최대 좌석</dt><dd>{detail.maxTableCapacity === null ? LABELS.UNKNOWN : `${detail.maxTableCapacity}인 테이블`}</dd></div>
                  <div><dt>룸</dt><dd>{boolLabel(detail.hasRoom, '있음', '없음')}</dd></div>
                  <div><dt>단체예약</dt><dd>{boolLabel(detail.groupReservation, '가능', '불가능')}</dd></div>
                  <div><dt>아이 동반</dt><dd>{detail.amenities.kidsPolicy === null ? LABELS.UNKNOWN : POLICY_LABELS[detail.amenities.kidsPolicy]}</dd></div>
                  <div><dt>반려동물 동반</dt><dd>{detail.amenities.petPolicy === null ? LABELS.UNKNOWN : POLICY_LABELS[detail.amenities.petPolicy]}</dd></div>
                  <div><dt>흡연 구역</dt><dd>{boolLabel(detail.amenities.smokingArea, '있음', '없음')}</dd></div>
                </dl>
              </section>
            </div>
            <section className={`${styles.section} ${styles.reviews}`} aria-labelledby="detail-reviews-heading">
              <h2 id="detail-reviews-heading">직장인 후기</h2>
              <ReviewList key={detail.id} restaurantId={detail.id} />
              <button type="button" className={styles.primary} onClick={writeReview} disabled={working}>후기 쓰기</button>
            </section>
          </div>
        </>}
    </article>
  )
}

function ReviewList({ restaurantId }: { restaurantId: Id }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [myId, setMyId] = useState<Id | null>(null)
  const [workingId, setWorkingId] = useState<Id | null>(null)
  const [helpfulError, setHelpfulError] = useState('')
  const [reviews, setReviews] = useState<Review[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [pending, setPending] = useState(true)
  const [error, setError] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let active = true
    reviewService.listByRestaurant(restaurantId, { page, limit: REVIEW_PAGE_SIZE }).then(({ data, meta }) => {
      if (!active) return
      setReviews(previous => page === 1 ? data : [...previous, ...data.filter(review => !previous.some(item => item.id === review.id))])
      setTotal(meta.total); setPending(false); setError(false)
    }).catch(() => { if (active) { setPending(false); setError(true) } })
    return () => { active = false }
  }, [restaurantId, page, retry])
  useEffect(() => {
    let active = true
    userService.getMeOrNull().then(({ data }) => { if (active) setMyId(data?.id ?? null) })
      .catch(() => { if (active) setMyId(null) })
    return () => { active = false }
  }, [])

  async function toggleHelpful(review: Review) {
    if (workingId) return
    const goToLogin = () => navigate(toLogin(location.pathname + location.search))
    if (!myId) { goToLogin(); return }
    setWorkingId(review.id); setHelpfulError('')
    try {
      if (review.isHelpfulByMe) await reviewService.removeHelpful(review.id)
      else await reviewService.addHelpful(review.id)
      // 작성자 점수도 바뀌므로 보이는 후기를 함께 새로 읽는다
      const pages = await Promise.all(Array.from({ length: page }, (_, index) =>
        reviewService.listByRestaurant(restaurantId, { page: index + 1, limit: REVIEW_PAGE_SIZE })))
      setReviews(pages.flatMap(({ data }) => data))
    } catch (error: unknown) {
      if (isApiError(error) && error.status === 401) goToLogin()
      else setHelpfulError('“도움돼요”를 반영하지 못했어요. 다시 시도해 주세요.')
    } finally { setWorkingId(null) }
  }

  return <>
    {reviews.length > 0 && <RiceBowlGuide />}
    {helpfulError && <p className={styles.feedback} role="alert">{helpfulError}</p>}
    {reviews.length > 0 && <ul className={styles.reviewList}>{reviews.map(review => <li key={review.id}>
      <div className={styles.reviewTop}><span className={styles.author}>{review.isAnonymous ? LABELS.ANONYMOUS : review.authorDisplayName}{review.authorRiceBowlScore !== null && <AuthorRiceBowl score={review.authorRiceBowlScore} />}<span>· {formatDate(review.createdAt)}</span></span><span className={styles.stars} aria-label={`5점 만점에 ${review.rating}점`}><span aria-hidden="true">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span> <span>{review.rating.toFixed(1)}</span></span></div>
      <p className={styles.reviewText}>{review.content}</p>
      <div className={styles.reviewBottom}>
        {review.isDemo && <span className={styles.demoBadge}>{LABELS.DEMO_DATA}</span>}
        <HelpfulButton count={review.helpfulCount} isPressed={review.isHelpfulByMe} isOwn={review.userId === myId} isWorking={workingId === review.id} onToggle={() => void toggleHelpful(review)} />
      </div>
    </li>)}</ul>}
    {pending ? <p className={styles.meta} role="status">후기를 불러오는 중이에요.</p> : error ? <div role="alert" className={styles.reviewError}><p>후기를 불러오지 못했어요.</p><button className={styles.secondary} onClick={() => { setPending(true); setError(false); setRetry(value => value + 1) }} type="button">{LABELS.RETRY}</button></div> : reviews.length === 0 ? <p className={styles.meta}>아직 등록된 후기가 없어요.</p> : reviews.length < total && <button type="button" className={styles.secondary} onClick={() => { setPending(true); setPage(value => value + 1) }}>후기 더 보기 ({reviews.length}/{total})</button>}
  </>
}

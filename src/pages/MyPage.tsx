import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES, toRestaurantDetail } from '../constants/routes'
import { restaurantService, reviewService, userService } from '../services'
import type { NotificationSetting, RestaurantCard, Review, RiceBowl, User } from '../types'
import { formatCategory } from '../features/map/format'
import { RiceBowlCard } from '../features/reviews/RiceBowlCard'
import { formatDistanceM } from '../utils/distance'
import { formatPriceKRW } from '../utils/filters'
import styles from './MyPage.module.css'

type ActiveTab = 'favorites' | 'reviews'
type ReviewWithRestaurant = Review & { restaurantName: string }

function formatReviewDate(date: string): string {
  return new Date(date).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function formatNotificationTime(time: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time)
  if (!match) return time

  const hour = Number(match[1])
  return `${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}:${match[2]}`
}

export function MyPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [favorites, setFavorites] = useState<RestaurantCard[]>([])
  const [reviews, setReviews] = useState<ReviewWithRestaurant[]>([])
  const [notificationSetting, setNotificationSetting] =
    useState<NotificationSetting | null>(null)
  const [riceBowl, setRiceBowl] = useState<RiceBowl | null>(null)
  const [activeTab, setActiveTab] = useState<ActiveTab>('favorites')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let isMounted = true

    async function loadMyPage() {
      setIsLoading(true)
      setError('')
      try {
        const { data: currentUser } = await userService.getMeOrNull()
        if (!isMounted) return
        setUser(currentUser)

        if (!currentUser) {
          setFavorites([])
          setReviews([])
          return
        }

        const [
          { data: favoriteCards },
          reviewResponse,
          { data: savedNotificationSetting },
          { data: myRiceBowl },
        ] = await Promise.all([
          userService.getFavorites(),
          reviewService.listMine({ limit: 100 }),
          userService.getNotificationSetting(),
          userService.getRiceBowl(),
        ])
        const reviewRecords = reviewResponse.data
        const { data: reviewRestaurants } = await restaurantService.getByIds(
          [...new Set(reviewRecords.map((review) => review.restaurantId))],
        )
        const restaurantNames = new Map(
          reviewRestaurants.map((restaurant) => [restaurant.id, restaurant.name]),
        )
        if (isMounted) {
          setFavorites(favoriteCards)
          setReviews(reviewRecords.map((review) => ({
            ...review,
            restaurantName: restaurantNames.get(review.restaurantId) ?? LABELS.UNKNOWN,
          })))
          setNotificationSetting(savedNotificationSetting)
          setRiceBowl(myRiceBowl)
        }
      } catch (loadError) {
        console.error('마이페이지 정보를 불러오지 못했어요.', loadError)
        if (isMounted) setError('내 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.')
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    void loadMyPage()
    return () => {
      isMounted = false
    }
  }, [reloadToken])

  async function handleLogout() {
    try {
      await userService.logout()
      navigate(ROUTES.LOGIN)
    } catch (logoutError) {
      console.error('로그아웃하지 못했어요.', logoutError)
      setError('로그아웃하지 못했어요. 다시 시도해 주세요.')
    }
  }

  async function handleRemoveFavorite(restaurantId: string) {
    try {
      await userService.removeFavorite(restaurantId)
      setFavorites((current) => current.filter((restaurant) => restaurant.id !== restaurantId))
    } catch (removeError) {
      console.error('찜한 식당을 목록에서 제거하지 못했어요.', removeError)
      setError('찜을 해제하지 못했어요. 다시 시도해 주세요.')
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>MY LUNCH</span>
            <h1 className={styles.title}>마이페이지</h1>
            <p className={styles.subtitle}>찜한 식당과 내가 쓴 후기를 모아봤어요.</p>
          </div>
        </header>

        {isLoading && <p className={styles.notice}>내 정보를 불러오는 중이에요.</p>}
        {!isLoading && !user && (
          <section className={styles.loginPrompt}>
            <h2>로그인이 필요해요</h2>
            <p>
              {userService.isEmailAuthConfigured()
                ? '로그인하면 찜한 식당과 내가 쓴 후기를 볼 수 있어요.'
                : '데모 계정으로 로그인하면 찜한 식당과 내가 쓴 후기를 볼 수 있어요.'}
            </p>
            <Link className={styles.primaryButton} to={ROUTES.LOGIN}>로그인하기</Link>
          </section>
        )}
        {error && (
          <div className={styles.error} role="alert">
            <p>{error}</p>
            <button type="button" onClick={() => setReloadToken((value) => value + 1)}>
              다시 불러오기
            </button>
          </div>
        )}

        {!isLoading && user && (
          <>
            <section className={styles.profileCard} aria-label="로그인한 계정">
              <div className={styles.avatar} aria-hidden="true">{user.displayName.slice(-1)}</div>
              <div className={styles.profileInfo}>
                <strong>{user.displayName}님</strong>
                {user.role === 'admin' && <p>관리자 계정 (후기·커뮤니티 삭제 관리 가능)</p>}
                {user.authProvider === 'demo' && <p>{LABELS.DEMO_LOGIN}</p>}
              </div>
              <button className={styles.logoutButton} type="button" onClick={() => void handleLogout()}>
                로그아웃
              </button>
            </section>

            {riceBowl && <RiceBowlCard {...riceBowl} />}

            <Link className={styles.notificationCard} to={ROUTES.MY_NOTIFICATIONS}>
              <span className={`material-symbols-rounded ${styles.notificationIcon}`} aria-hidden="true">
                notifications
              </span>
              <span className={styles.notificationCopy}>
                <strong>점심 알림 설정</strong>
                <span>
                  {notificationSetting?.enabled ? '매일' : '꺼짐'} ·{' '}
                  {formatNotificationTime(notificationSetting?.localTime ?? '11:30')}
                </span>
              </span>
              <span className={`material-symbols-rounded ${styles.notificationArrow}`} aria-hidden="true">
                chevron_right
              </span>
            </Link>

            <div className={styles.tabs} role="tablist" aria-label="내 정보">
              <button
                className={activeTab === 'favorites' ? styles.activeTab : ''}
                type="button"
                role="tab"
                aria-selected={activeTab === 'favorites'}
                onClick={() => setActiveTab('favorites')}
              >
                찜한 식당 <span>{favorites.length}</span>
              </button>
              <button
                className={activeTab === 'reviews' ? styles.activeTab : ''}
                type="button"
                role="tab"
                aria-selected={activeTab === 'reviews'}
                onClick={() => setActiveTab('reviews')}
              >
                내 후기 <span>{reviews.length}</span>
              </button>
            </div>

            {activeTab === 'favorites' && (
              <section className={styles.itemList} role="tabpanel" aria-label="찜한 식당 목록">
                {favorites.length === 0 ? (
                  <div className={styles.emptyState}>
                    <span className="material-symbols-rounded" aria-hidden="true">favorite</span>
                    <h2>아직 찜한 식당이 없어요</h2>
                    <p>마음에 드는 식당을 찜하면 여기에 모아둘게요.</p>
                    <Link to={ROUTES.RESTAURANTS}>맛집 둘러보기</Link>
                  </div>
                ) : (
                  favorites.map((restaurant) => (
                    <article className={styles.favoriteCard} key={restaurant.id}>
                      <div className={styles.cardMain}>
                        <Link to={toRestaurantDetail(restaurant.id)} className={styles.itemTitle}>
                          {restaurant.name}
                        </Link>
                        <p className={styles.itemMeta}>
                          {formatCategory(restaurant.category)} · {restaurant.region}
                        </p>
                        <p className={styles.itemMeta}>
                          {formatDistanceM(restaurant.distanceM)} · {formatPriceKRW(restaurant.priceKRW)}
                        </p>
                      </div>
                      <button
                        className={styles.removeButton}
                        type="button"
                        aria-label={`${restaurant.name} 찜 해제`}
                        onClick={() => void handleRemoveFavorite(restaurant.id)}
                      >
                        찜 해제
                      </button>
                    </article>
                  ))
                )}
              </section>
            )}

            {activeTab === 'reviews' && (
              <section className={styles.itemList} role="tabpanel" aria-label="내 후기 목록">
                {reviews.length === 0 ? (
                  <div className={styles.emptyState}>
                    <span className="material-symbols-rounded" aria-hidden="true">rate_review</span>
                    <h2>아직 작성한 후기가 없어요</h2>
                    <p>식당을 방문한 뒤 후기를 남겨보세요.</p>
                    <Link to={ROUTES.RESTAURANTS}>맛집 둘러보기</Link>
                  </div>
                ) : (
                  reviews.map((review) => (
                    <article className={styles.reviewCard} key={review.id}>
                      <div className={styles.reviewHeader}>
                        <Link to={toRestaurantDetail(review.restaurantId)} className={styles.itemTitle}>
                          {review.restaurantName}
                        </Link>
                        <time className={styles.itemMeta} dateTime={review.createdAt}>
                          {formatReviewDate(review.createdAt)}
                        </time>
                      </div>
                      <p className={styles.rating} aria-label={`별점 ${review.rating}점`}>
                        {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                      </p>
                      <p className={styles.reviewContent}>{review.content}</p>
                    </article>
                  ))
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}

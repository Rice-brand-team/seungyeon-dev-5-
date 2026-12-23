import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES } from '../constants/routes'
import { OPTION_COUNT, getPlayableCategories } from '../features/games/balance'
import { BalanceGame } from '../features/games/BalanceGame'
import type { BalanceCandidate } from '../features/games/balanceMatch'
import { GameResult } from '../features/games/GameResult'
import { getAllRestaurants } from '../features/games/getAllRestaurants'
import { RouletteGame } from '../features/games/RouletteGame'
import { withCompany } from '../features/location/companyQuery'
import { StateMessage } from '../features/map/StateMessage'
import { DataNotice } from '../features/restaurants/DataNotice'
import { companyService, isApiError, restaurantService } from '../services'
import type { Company, RestaurantQuery } from '../types'
import {
  countActiveFilters,
  parseRestaurantQuery,
  serializeRestaurantQuery,
} from '../utils/filters'
import styles from './GamesPage.module.css'

/** 주소에 고른 게임을 남기는 이름. 없으면 룰렛이다. */
const GAME_PARAM = 'game'

const GAMES = [
  { id: 'roulette', label: '룰렛' },
  { id: 'balance', label: '밸런스게임' },
] as const

type Game = (typeof GAMES)[number]['id']

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'companyNotFound' }
  | { status: 'ready'; company: Company; candidates: BalanceCandidate[] }

function getGamePath(search: string, game: Game): string {
  const params = new URLSearchParams(search)
  if (game === 'roulette') params.delete(GAME_PARAM)
  else params.set(GAME_PARAM, game)
  return `${ROUTES.GAMES}?${params.toString()}`
}

/** 밸런스게임은 메뉴 이름도 쓴다. 실제 장소는 음식 종류를 몰라 할 수 없으니 불러오지 않는다. */
async function loadGame(
  query: RestaurantQuery,
  game: Game,
): Promise<{ company: Company; candidates: BalanceCandidate[] }> {
  const { data: company } = await companyService.getById(query.companyId)
  if (game === 'balance' && !company.isDemo) return { company, candidates: [] }

  const restaurants = await getAllRestaurants(query)
  const candidates = await Promise.all(
    restaurants.map(async (restaurant) => ({
      restaurant,
      menuNames:
        game === 'balance'
          ? (await restaurantService.getMenus(restaurant.id)).data.map(
              ({ name }) => name,
            )
          : [],
    })),
  )
  return { company, candidates }
}

/** 점심 미니게임 — 주소의 회사와 맛집 목록에서 적용한 조건을 이어받는다. */
export function GamesPage() {
  const { search } = useLocation()
  const { companyId, ...filters } = parseRestaurantQuery(search)
  const game: Game =
    new URLSearchParams(search).get(GAME_PARAM) === 'balance'
      ? 'balance'
      : 'roulette'

  return (
    <div className={styles.page}>
      {companyId ? (
        <div className={styles.container}>
          <header className={styles.header}>
            <h1 className={styles.title}>게임으로 점심 정하기</h1>
            <nav className={styles.games} aria-label="게임 선택">
              {GAMES.map(({ id, label }) => (
                <Link
                  key={id}
                  className={`${styles.game}${id === game ? ` ${styles.activeGame}` : ''}`}
                  to={getGamePath(search, id)}
                  aria-current={id === game ? 'page' : undefined}
                  replace
                >
                  {label}
                </Link>
              ))}
            </nav>
          </header>
          {/* 게임이나 조건이 바뀌면 처음부터 다시 시작한다 */}
          <GameContent
            key={search}
            game={game}
            query={{ ...filters, companyId, page: 1 }}
            roulettePath={getGamePath(search, 'roulette')}
          />
        </div>
      ) : (
        <StateMessage
          title="회사 위치를 먼저 선택해 주세요"
          description="회사를 고르면 1km 안의 식당으로 게임을 할 수 있어요."
          action={<Link to={ROUTES.LOCATION}>회사 위치 선택하기</Link>}
        />
      )}
    </div>
  )
}

interface GameContentProps {
  game: Game
  query: RestaurantQuery
  roulettePath: string
}

function GameContent({
  game,
  query: listQuery,
  roulettePath,
}: GameContentProps) {
  // 부모가 다시 그려져도 같은 조건으로 한 번만 불러오도록 처음 값을 쓴다.
  // 밸런스게임은 음식 종류를 1번 질문에서 새로 고르고, 동점이면 가까운 순이다.
  const [query] = useState<RestaurantQuery>(() =>
    game === 'balance'
      ? { ...listQuery, categories: [], sort: 'distanceAsc' }
      : listQuery,
  )
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadGame(query, game)
      .then((loaded) => {
        if (!cancelled) setState({ status: 'ready', ...loaded })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setState({
          status:
            isApiError(error) && error.status === 404
              ? 'companyNotFound'
              : 'error',
        })
      })
    return () => {
      cancelled = true
    }
  }, [query, game, retryCount])

  function handleRetry() {
    setState({ status: 'loading' })
    setRetryCount((count) => count + 1)
  }

  if (state.status === 'loading') {
    return (
      <StateMessage
        title="주변 식당을 불러오는 중이에요"
        description="식당이 많은 곳은 10초쯤 걸릴 수 있어요."
      />
    )
  }

  if (state.status === 'companyNotFound') {
    return (
      <StateMessage
        title="선택한 회사를 찾지 못했어요"
        description="회사 위치를 다시 선택해 주세요."
        action={<Link to={ROUTES.LOCATION}>회사 위치 선택하기</Link>}
      />
    )
  }

  if (state.status === 'error') {
    return (
      <StateMessage
        title={LABELS.ERROR_TITLE}
        description={LABELS.ERROR_DESCRIPTION}
        action={
          <button type="button" onClick={handleRetry}>
            {LABELS.RETRY}
          </button>
        }
      />
    )
  }

  const { company, candidates } = state
  const restaurants = candidates.map(({ restaurant }) => restaurant)
  const filterCount = countActiveFilters(query)
  const listPath = `${ROUTES.RESTAURANTS}?${serializeRestaurantQuery(listQuery)}`

  if (game === 'balance' && !company.isDemo) {
    return (
      <StateMessage
        title="여기서는 밸런스게임을 할 수 없어요"
        description="실제 식당은 음식 종류와 메뉴가 확인되지 않아 답에 맞는 곳을 고를 수 없어요. 룰렛은 할 수 있어요."
        action={<Link to={roulettePath}>룰렛 하기</Link>}
      />
    )
  }

  if (restaurants.length === 0) {
    return filterCount > 0 ? (
      <StateMessage
        title={LABELS.EMPTY_TITLE}
        description="조건을 바꾸면 게임을 할 수 있어요."
        action={<Link to={listPath}>조건 바꾸기</Link>}
      />
    ) : (
      <StateMessage
        title="1km 안에 식당이 아직 없어요"
        description="다른 회사를 선택하면 게임을 할 수 있어요."
        action={
          <Link to={withCompany(ROUTES.LOCATION, company.id)}>회사 바꾸기</Link>
        }
      />
    )
  }

  if (
    game === 'balance' &&
    getPlayableCategories(candidates).length < OPTION_COUNT
  ) {
    return (
      <StateMessage
        title="고를 수 있는 음식 종류가 부족해요"
        description="조건을 줄이면 밸런스게임을 할 수 있어요."
        action={<Link to={listPath}>조건 바꾸기</Link>}
      />
    )
  }

  return (
    <>
      <div className={styles.conditions}>
        <p className={styles.subtitle}>
          {company.name} 1km 안{' '}
          {filterCount > 0 ? `· 조건 ${filterCount}개 적용` : '· 조건 없음'}
          <Link className={styles.filterLink} to={listPath}>
            조건 바꾸기
          </Link>
        </p>
        {game === 'balance' && (listQuery.categories?.length ?? 0) > 0 && (
          <p className={styles.subtitle}>
            음식 종류 조건은 빼고, 게임에서 새로 골라요.
          </p>
        )}
        <DataNotice company={company} restaurants={restaurants} />
      </div>

      {game === 'balance' ? (
        <BalanceGame
          companyId={company.id}
          candidates={candidates}
          getListPath={(category) =>
            `${ROUTES.RESTAURANTS}?${serializeRestaurantQuery({
              ...query,
              categories: [category],
            })}`
          }
        />
      ) : restaurants.length === 1 ? (
        <div className={styles.single}>
          <p className={styles.subtitle}>
            조건에 맞는 식당이 1곳뿐이라 바로 보여 드려요.
          </p>
          <GameResult companyId={company.id} restaurant={restaurants[0]} />
        </div>
      ) : (
        <RouletteGame companyId={company.id} restaurants={restaurants} />
      )}
    </>
  )
}

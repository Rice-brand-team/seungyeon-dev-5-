import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES } from '../constants/routes'
import {
  COMPANY_ID_PARAM,
  withCompany,
} from '../features/location/companyQuery'
import { StateMessage } from '../features/map/StateMessage'
import { useKakaoMaps } from '../features/map/useKakaoMaps'
import { companyService } from '../services'
import type { Company } from '../types'
import styles from './LocationPage.module.css'

/** 글자를 칠 때마다 조회하지 않고, 입력이 멈춘 뒤 이만큼 기다렸다가 찾는다 */
const SEARCH_DELAY_MS = 400

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; companies: Company[] }

/** 회사 위치 선택 (4번 파트) — 고른 회사는 ?companyId= 로 지도 · 목록에 넘긴다. */
export function LocationPage() {
  const navigate = useNavigate()
  const kakao = useKakaoMaps()
  const [searchParams] = useSearchParams()
  const initialCompanyId = searchParams.get(COMPANY_ID_PARAM)

  const [keyword, setKeyword] = useState('')
  const [selected, setSelected] = useState<Company | null>(null)
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [retryCount, setRetryCount] = useState(0)

  // 검색어가 없으면 시연용 회사, 있으면 전국의 실제 장소를 찾는다
  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(
      () => {
        companyService
          .getAll(keyword)
          .then((response) => {
            if (!cancelled) {
              setState({ status: 'ready', companies: response.data })
            }
          })
          .catch(() => {
            if (!cancelled) setState({ status: 'error' })
          })
      },
      keyword.trim() ? SEARCH_DELAY_MS : 0,
    )
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [keyword, retryCount])

  // 지도에서 "회사 바꾸기"로 돌아왔을 때, 이전에 고른 회사를 미리 선택해 둔다
  useEffect(() => {
    if (!initialCompanyId) return
    let cancelled = false
    companyService
      .getById(initialCompanyId)
      .then((response) => {
        if (!cancelled) setSelected((current) => current ?? response.data)
      })
      .catch(() => {
        // 없는 회사 ID면 아무것도 선택하지 않은 상태로 둔다
      })
    return () => {
      cancelled = true
    }
  }, [initialCompanyId])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected) navigate(withCompany(ROUTES.MAP, selected.id))
  }

  function handleKeywordChange(nextKeyword: string) {
    setKeyword(nextKeyword)
    setState({ status: 'loading' })
  }

  function handleRetry() {
    setState({ status: 'loading' })
    setRetryCount((count) => count + 1)
  }

  return (
    <form className={styles.page} onSubmit={handleSubmit}>
      <div className={styles.body}>
        <header className={styles.header}>
          <h1 className={styles.title}>회사 위치를 선택해 주세요</h1>
          <p className={styles.description}>
            선택한 회사에서 1km 안의 점심 식당을 찾아 드려요.
          </p>
        </header>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="company-search">
            회사 · 역 · 동네 검색
          </label>
          <input
            id="company-search"
            className={styles.input}
            type="search"
            value={keyword}
            onChange={(event) => handleKeywordChange(event.target.value)}
            placeholder="예: 판교역, 서면역"
            autoComplete="off"
          />
        </div>

        <p className={styles.source}>
          {kakao.status === 'ready' ? (
            '장소 자료: 카카오맵'
          ) : (
            <>
              장소 자료 ©{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
              >
                OpenStreetMap
              </a>
            </>
          )}
        </p>

        {state.status === 'loading' && (
          <StateMessage title="위치를 찾는 중이에요" />
        )}

        {state.status === 'error' && (
          <StateMessage
            title="위치를 불러오지 못했어요"
            description={LABELS.ERROR_DESCRIPTION}
            action={
              <button type="button" onClick={handleRetry}>
                {LABELS.RETRY}
              </button>
            }
          />
        )}

        {state.status === 'ready' && state.companies.length === 0 && (
          <StateMessage
            title="검색한 위치를 찾지 못했어요"
            description="두 글자 이상으로, 가까운 역이나 동네 이름을 찾아보세요."
            action={
              <button type="button" onClick={() => handleKeywordChange('')}>
                검색어 지우기
              </button>
            }
          />
        )}

        {state.status === 'ready' && state.companies.length > 0 && (
          <fieldset className={styles.list}>
            <legend className={styles.legend}>
              {keyword.trim() ? '검색 결과' : '시연용 회사'}
            </legend>
            {state.companies.map((company) => (
              <label key={company.id} className={styles.option}>
                <input
                  className={styles.radio}
                  type="radio"
                  name="company"
                  value={company.id}
                  checked={selected?.id === company.id}
                  onChange={() => setSelected(company)}
                />
                <span className={styles.optionText}>
                  <span className={styles.optionName}>{company.name}</span>
                  <span className={styles.optionRegion}>{company.region}</span>
                  {company.isDemo && (
                    <span className={styles.demo}>{LABELS.DEMO_DATA}</span>
                  )}
                </span>
                <svg
                  className={styles.check}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M9.6 16.6 5.4 12.4 4 13.8l5.6 5.6L20 9l-1.4-1.4-9 9Z" />
                </svg>
              </label>
            ))}
          </fieldset>
        )}
      </div>

      <div className={styles.cta}>
        <p className={styles.selection} aria-live="polite">
          {selected
            ? `선택한 위치: ${selected.name}`
            : '위치를 선택하면 지도를 볼 수 있어요.'}
        </p>
        <button
          type="submit"
          className={styles.primary}
          disabled={selected === null}
        >
          1km 지도 보기
        </button>
        {selected && (
          <Link
            className={styles.secondary}
            to={withCompany(ROUTES.RESTAURANTS, selected.id)}
          >
            목록으로 보기
          </Link>
        )}
      </div>
    </form>
  )
}

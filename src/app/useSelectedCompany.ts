import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { ROUTES } from '../constants/routes'
import { COMPANY_ID_PARAM } from '../features/location/companyQuery'
import { companyService } from '../services'
import type { Company, Id } from '../types'

const COMPANY_PATHS: string[] = [
  ROUTES.LANDING,
  ROUTES.LOCATION,
  ROUTES.MAP,
  ROUTES.RESTAURANTS,
  ROUTES.COMPARE,
  ROUTES.GAMES,
]

/** 회사 기준으로 보여 주는 화면인지 (식당 상세 포함) */
function usesCompany(pathname: string): boolean {
  return (
    COMPANY_PATHS.includes(pathname) ||
    pathname.startsWith(`${ROUTES.RESTAURANTS}/`)
  )
}

export interface SelectedCompany {
  /** 탭과 헤더가 넘겨줄 회사. 아직 고르지 않았으면 undefined */
  companyId?: Id
  /** 헤더에 보여 줄 이름. 모르면 undefined */
  companyName?: string
  /** 회사가 빠진 주소로 왔을 때, 회사를 붙여 다시 갈 주소 */
  redirectTo?: string
}

/**
 * 지금 고른 회사. 주소의 ?companyId= 가 기준이고,
 * 주소에 없는 화면(마이 · 로그인 등)에서는 마지막으로 고른 회사를 기억해 이어 준다.
 * 새로고침하면 주소에 있는 것만 남는다.
 */
export function useSelectedCompany(): SelectedCompany {
  const { pathname, search, hash } = useLocation()
  const params = new URLSearchParams(search)
  const urlCompanyId = params.get(COMPANY_ID_PARAM)
  const [lastCompany, setLastCompany] = useState<Company | null>(null)

  useEffect(() => {
    if (!urlCompanyId) return
    let cancelled = false
    companyService
      .getById(urlCompanyId)
      .then(({ data }) => {
        if (!cancelled) setLastCompany(data)
      })
      .catch(() => {
        // 없는 회사는 기억하지 않는다. 안내는 각 화면이 보여 준다.
      })
    return () => {
      cancelled = true
    }
  }, [urlCompanyId])

  if (urlCompanyId) {
    return {
      companyId: urlCompanyId,
      companyName:
        lastCompany?.id === urlCompanyId ? lastCompany.name : undefined,
    }
  }
  if (!lastCompany) return {}

  params.set(COMPANY_ID_PARAM, lastCompany.id)
  return {
    companyId: lastCompany.id,
    companyName: lastCompany.name,
    redirectTo: usesCompany(pathname)
      ? `${pathname}?${params.toString()}${hash}`
      : undefined,
  }
}

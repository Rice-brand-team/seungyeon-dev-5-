/**
 * 회사 데이터 통로 — 회사 위치 선택(/location)에서 쓴다.
 *   GET /companies → getAll(q?)
 *
 * 검색어가 없으면 시연용 회사, 있으면 전국의 실제 장소까지 찾는다.
 */
import type { ApiResponse, Company, Id } from '../types'
import { notFound } from './apiError'
import { companies } from './mockDb'
import { findRealPlace, isRealPlaceId, searchRealPlaces } from './realPlaces'

const MIN_KEYWORD_LENGTH = 2

/** (통로 내부용) 회사 한 곳. 없는 ID면 404 오류. */
export async function findCompany(companyId: Id): Promise<Company> {
  const demo = companies.find((item) => item.id === companyId)
  if (demo) return demo
  const place = isRealPlaceId(companyId) ? await findRealPlace(companyId) : null
  if (!place) throw notFound('회사')
  return place
}

export const companyService = {
  /** 회사 목록. 검색어가 두 글자 이상이면 전국의 실제 장소도 함께 찾는다. */
  async getAll(q?: string): Promise<ApiResponse<Company[]>> {
    const keyword = q?.trim() ?? ''
    if (!keyword) return { data: companies }
    const demos = companies.filter((company) =>
      `${company.name} ${company.region}`
        .toLowerCase()
        .includes(keyword.toLowerCase()),
    )
    if (keyword.length < MIN_KEYWORD_LENGTH) return { data: demos }

    return { data: [...demos, ...(await searchRealPlaces(keyword))] }
  },

  /** 회사 한 곳. 없는 ID면 404 오류. */
  async getById(companyId: Id): Promise<ApiResponse<Company>> {
    return { data: await findCompany(companyId) }
  },
}

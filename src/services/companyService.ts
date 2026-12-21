/**
 * 회사 데이터 통로 — 회사 위치 선택(/location)에서 쓴다.
 *   GET /companies → getAll(q?)
 */
import type { ApiResponse, Company, Id } from '../types'
import { notFound } from './apiError'
import { companies } from './mockDb'

export const companyService = {
  /** 회사 목록. 검색어를 주면 이름 · 지역에 그 글자가 들어간 회사만. */
  async getAll(q?: string): Promise<ApiResponse<Company[]>> {
    const keyword = q?.trim().toLowerCase()
    if (!keyword) return { data: companies }
    return {
      data: companies.filter((company) =>
        `${company.name} ${company.region}`.toLowerCase().includes(keyword),
      ),
    }
  },

  /** 회사 한 곳. 없는 ID면 404 오류. */
  async getById(companyId: Id): Promise<ApiResponse<Company>> {
    const company = companies.find((item) => item.id === companyId)
    if (!company) throw notFound('회사')
    return { data: company }
  },
}

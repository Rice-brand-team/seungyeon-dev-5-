/**
 * 회사 데이터 통로 — 회사 위치 선택(/location)에서 쓴다.
 *   GET /companies → getAll(q?)
 *
 * 검색어가 없으면 시연용 회사, 있으면 전국의 실제 장소(오픈스트리트맵)까지 찾는다.
 */
import type { ApiResponse, Company, Id } from '../types'
import { notFound } from './apiError'
import { companies } from './mockDb'
import { findOsmPlace, isOsmId, searchPlaces } from './osmPlaces'
import { STORAGE_KEYS, readStorage, writeStorage } from './storage'

const MIN_KEYWORD_LENGTH = 2
const SAVED_PLACE_LIMIT = 20

/** 고른 적 있는 장소를 기억해 두고, 새로고침할 때 다시 조회하지 않는다 */
function savePlace(place: Company): void {
  const saved = readStorage<Company[]>(STORAGE_KEYS.PLACES, [])
  writeStorage(
    STORAGE_KEYS.PLACES,
    [place, ...saved.filter((item) => item.id !== place.id)].slice(
      0,
      SAVED_PLACE_LIMIT,
    ),
  )
}

/** 최근 검색 결과 — 여기서 고른 장소는 다시 조회하지 않는다 */
const searched = new Map<Id, Company>()

/** (통로 내부용) 회사 한 곳. 없는 ID면 404 오류. */
export async function findCompany(companyId: Id): Promise<Company> {
  const demo = companies.find((item) => item.id === companyId)
  if (demo) return demo
  if (!isOsmId(companyId)) throw notFound('회사')

  const saved = readStorage<Company[]>(STORAGE_KEYS.PLACES, []).find(
    (item) => item.id === companyId,
  )
  if (saved) return saved
  const place = searched.get(companyId) ?? (await findOsmPlace(companyId))
  if (!place) throw notFound('회사')
  savePlace(place)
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

    const places = await searchPlaces(keyword)
    for (const place of places) searched.set(place.id, place)
    return { data: [...demos, ...places] }
  },

  /** 회사 한 곳. 없는 ID면 404 오류. */
  async getById(companyId: Id): Promise<ApiResponse<Company>> {
    return { data: await findCompany(companyId) }
  },
}

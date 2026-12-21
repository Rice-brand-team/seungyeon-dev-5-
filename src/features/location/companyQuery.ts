/**
 * 선택한 회사를 주소 쿼리(?companyId=)로 넘기는 도우미 (4번 파트).
 *
 * 계약서 v2: 선택한 회사는 URL 쿼리 companyId로 유지한다.
 * 지도(/map)와 목록(/restaurants)이 같은 이름을 쓴다.
 */
import type { Id } from '../../types'

export const COMPANY_ID_PARAM = 'companyId'

/** 주소 뒤에 ?companyId= 를 붙인다. */
export function withCompany(path: string, companyId: Id): string {
  const params = new URLSearchParams({ [COMPANY_ID_PARAM]: companyId })
  return `${path}?${params.toString()}`
}

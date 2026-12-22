import { companyService } from '../../services'
import type { Company, Id } from '../../types'

/** 주소의 회사를 찾는다. 회사를 고르지 않았으면 첫 번째 시연용 회사를 쓴다. */
export async function resolveCompany(companyId?: Id): Promise<Company> {
  if (companyId) return (await companyService.getById(companyId)).data
  const [firstDemoCompany] = (await companyService.getAll()).data
  return firstDemoCompany
}

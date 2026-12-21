/**
 * 사전예약 통로 — 시연용 가상 접수.
 *   POST /pre-registrations/demo → submitDemo(variant)
 *
 * 연락처를 받지 않고, 아무것도 저장하지 않는다. 접수됐다는 응답만 돌려준다.
 */
import type { ApiResponse, LandingVariant } from '../types'
import { badRequest } from './apiError'

export const preRegistrationService = {
  async submitDemo(
    variant: LandingVariant,
  ): Promise<ApiResponse<{ accepted: true; isDemo: true }>> {
    if (variant !== 'A' && variant !== 'B') {
      throw badRequest('variant must be A or B')
    }
    return { data: { accepted: true, isDemo: true } }
  },
}

/**
 * 데이터 통로 — 화면은 여기서만 가져다 쓴다.
 *   import { restaurantService, isApiError } from '../services'
 *
 * 화면에서 src/mocks나 이 폴더의 다른 파일(mockDb, storage, session, reviewStore)을
 * 직접 불러오지 않는다.
 */
export { ApiError, isApiError } from './apiError'
export { communityService } from './communityService'
export { companyService } from './companyService'
export { preRegistrationService } from './preRegistrationService'
export { restaurantService } from './restaurantService'
export { reviewService } from './reviewService'
export { resetDemoData } from './storage'
export { userService } from './userService'

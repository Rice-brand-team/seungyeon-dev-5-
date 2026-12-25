/**
 * 통로가 던지는 오류. 계약서 v2 5번의 상태코드 · 오류 코드를 그대로 쓴다.
 *   400 잘못된 입력 · 401 로그인 필요 · 403 권한 없음 · 404 없음 · 409 중복 · 500 서버 오류
 *
 * 화면에서 쓰는 법:
 *   try { await reviewService.create(input) }
 *   catch (error) { if (isApiError(error) && error.status === 401) { 로그인으로 보내기 } }
 */
import type { ApiErrorCode } from '../types'

export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode
  readonly details?: unknown

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export const badRequest = (message: string, details?: unknown) =>
  new ApiError(400, 'INVALID_INPUT', message, details)
export const invalidQuery = (message: string) =>
  new ApiError(400, 'INVALID_QUERY', message)
export const unauthorized = () =>
  new ApiError(401, 'UNAUTHORIZED', '로그인이 필요해요.')
export const forbidden = () =>
  new ApiError(403, 'FORBIDDEN', '권한이 없어요.')
export const notFound = (what: string) =>
  new ApiError(404, 'NOT_FOUND', `${what}을(를) 찾을 수 없어요.`)
export const conflict = (message: string) =>
  new ApiError(409, 'CONFLICT', message)

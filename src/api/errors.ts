import { isAxiosError } from 'axios'
import type { ApiErrorDetail } from '@/types/common'

export function getApiErrorDetail(error: unknown): ApiErrorDetail | undefined {
  if (isAxiosError(error) && error.response?.data?.detail) {
    return error.response.data.detail as ApiErrorDetail
  }
  return undefined
}

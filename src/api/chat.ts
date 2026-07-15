import { http } from './http'
import type { ChatRequest, ChatResponse } from '@/types/chat'

const CHAT_TIMEOUT_MS = 30000

export function sendChatMessage(request: ChatRequest) {
  return http
    .post<ChatResponse>('/chat', request, { timeout: CHAT_TIMEOUT_MS })
    .then((res) => res.data)
}

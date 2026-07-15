export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface LocationRef {
  content_id: string
  content_type_id: string
  title: string
  addr1: string | null
}

export interface PostRef {
  id: number
  category: string
  title: string
}

export interface ChatRequest {
  message: string
  history: ChatMessage[]
}

export interface ChatResponse {
  reply: string
  references: LocationRef[]
  post_references: PostRef[]
}

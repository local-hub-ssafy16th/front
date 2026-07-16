import type { PageMeta } from './common'

export interface Comment {
  id: number
  post_id: number
  content: string
  created_at: string
  updated_at: string
}

export interface CommentListResponse extends PageMeta {
  items: Comment[]
}

export interface CommentCreatePayload {
  content: string
  password: string
}

export interface CommentUpdatePayload {
  content: string
  password: string
}

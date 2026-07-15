import type { PageMeta } from './common'

export type PostCategory = 'tour' | 'food' | 'festival'

export interface PostListItem {
  id: number
  category: PostCategory
  title: string
  created_at: string
  updated_at: string
}

export interface PostDetail extends PostListItem {
  content: string
}

export interface PostListResponse extends PageMeta {
  items: PostListItem[]
}

export interface PostQuery {
  category?: PostCategory
  keyword?: string
  page?: number
  size?: number
}

export interface PostCreatePayload {
  category: PostCategory
  title: string
  content: string
  password: string
}

export interface PostUpdatePayload {
  title: string
  content: string
  password: string
}

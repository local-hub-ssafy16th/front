import type { PageMeta } from './common'

export type PostCategory = 'tour' | 'food' | 'festival'
export type PostSearchScope = 'title' | 'content' | 'all'
export type PostSortOption = 'latest' | 'views' | 'likes' | 'comments'

export interface ImageMeta {
  id: number
  url: string
  filename: string
  content_type: string
  size_bytes: number
  width: number | null
  height: number | null
  sort_order: number
}

export interface PostListItem {
  id: number
  category: PostCategory
  title: string
  view_count: number
  like_count: number
  comment_count: number
  thumbnail_url: string | null
  created_at: string
  updated_at: string
}

export interface PostDetail extends PostListItem {
  content: string
  liked: boolean
  images: ImageMeta[]
}

export interface PostListResponse extends PageMeta {
  items: PostListItem[]
}

export interface PostQuery {
  category?: PostCategory
  keyword?: string
  search_scope?: PostSearchScope
  sort?: PostSortOption
  page?: number
  size?: number
}

export interface PostCreatePayload {
  category: PostCategory
  title: string
  content: string
  password: string
  images: File[]
}

export interface PostUpdatePayload {
  title: string
  content: string
  password: string
  keepImageIds: number[]
  images: File[]
}

export interface LikeResponse {
  post_id: number
  like_count: number
  liked: boolean
}

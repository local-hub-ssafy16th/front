import { http } from './http'
import type {
  PostCreatePayload,
  PostDetail,
  PostListResponse,
  PostQuery,
  PostUpdatePayload,
} from '@/types/post'

export function getPosts(query: PostQuery) {
  return http.get<PostListResponse>('/posts', { params: query }).then((res) => res.data)
}

export function getPost(postId: number) {
  return http.get<PostDetail>(`/posts/${postId}`).then((res) => res.data)
}

export function createPost(payload: PostCreatePayload) {
  return http.post<PostDetail>('/posts', payload).then((res) => res.data)
}

export function verifyPostPassword(postId: number, password: string) {
  return http
    .post<{ verified: boolean }>(`/posts/${postId}/verify`, { password })
    .then((res) => res.data)
}

export function updatePost(postId: number, payload: PostUpdatePayload) {
  return http.put<PostDetail>(`/posts/${postId}`, payload).then((res) => res.data)
}

export function deletePost(postId: number, password: string) {
  return http.delete(`/posts/${postId}`, { data: { password } })
}

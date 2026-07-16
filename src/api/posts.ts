import { http } from './http'
import type {
  LikeResponse,
  PostCreatePayload,
  PostDetail,
  PostListResponse,
  PostQuery,
  PostUpdatePayload,
} from '@/types/post'

export function getPostsFromApi(query: PostQuery) {
  return http.get<PostListResponse>('/v2/posts', { params: query }).then((res) => res.data)
}

export function getPosts(query: PostQuery) {
  return getPostsFromApi(query)
}

export function getPostFromApi(postId: number) {
  return http.get<PostDetail>(`/v2/posts/${postId}`).then((res) => res.data)
}

export function getPost(postId: number) {
  return getPostFromApi(postId)
}

export function createPostFromApi(payload: PostCreatePayload) {
  const formData = new FormData()
  formData.append('category', payload.category)
  formData.append('title', payload.title)
  formData.append('content', payload.content)
  formData.append('password', payload.password)
  payload.images.forEach((file) => formData.append('images', file))

  return http.post<PostDetail>('/v2/posts', formData).then((res) => res.data)
}

export function createPost(payload: PostCreatePayload) {
  return createPostFromApi(payload)
}

export function updatePostFromApi(postId: number, payload: PostUpdatePayload) {
  const formData = new FormData()
  formData.append('title', payload.title)
  formData.append('content', payload.content)
  formData.append('password', payload.password)
  formData.append('keep_image_ids', payload.keepImageIds.join(','))
  payload.images.forEach((file) => formData.append('images', file))

  return http.put<PostDetail>(`/v2/posts/${postId}`, formData).then((res) => res.data)
}

export function updatePost(postId: number, payload: PostUpdatePayload) {
  return updatePostFromApi(postId, payload)
}

export function verifyPostPasswordFromApi(postId: number, password: string) {
  return http
    .post<{ verified: boolean }>(`/posts/${postId}/verify`, { password })
    .then((res) => res.data)
}

export function verifyPostPassword(postId: number, password: string) {
  return verifyPostPasswordFromApi(postId, password)
}

export function deletePostFromApi(postId: number, password: string) {
  return http.delete(`/posts/${postId}`, { data: { password } })
}

export function deletePost(postId: number, password: string) {
  return deletePostFromApi(postId, password)
}

export function likePostFromApi(postId: number) {
  return http.post<LikeResponse>(`/posts/${postId}/like`).then((res) => res.data)
}

export function likePost(postId: number) {
  return likePostFromApi(postId)
}

export function unlikePostFromApi(postId: number) {
  return http.delete<LikeResponse>(`/posts/${postId}/like`).then((res) => res.data)
}

export function unlikePost(postId: number) {
  return unlikePostFromApi(postId)
}

import { http } from './http'
import type {
  Comment,
  CommentCreatePayload,
  CommentListResponse,
  CommentUpdatePayload,
} from '@/types/comment'

export function getCommentsFromApi(postId: number, page = 1, size = 20) {
  return http
    .get<CommentListResponse>(`/posts/${postId}/comments`, { params: { page, size } })
    .then((res) => res.data)
}

export function getComments(postId: number, page = 1, size = 20) {
  return getCommentsFromApi(postId, page, size)
}

export function createCommentFromApi(postId: number, payload: CommentCreatePayload) {
  return http.post<Comment>(`/posts/${postId}/comments`, payload).then((res) => res.data)
}

export function createComment(postId: number, payload: CommentCreatePayload) {
  return createCommentFromApi(postId, payload)
}

export function verifyCommentPasswordFromApi(commentId: number, password: string) {
  return http
    .post<{ verified: boolean }>(`/comments/${commentId}/verify`, { password })
    .then((res) => res.data)
}

export function verifyCommentPassword(commentId: number, password: string) {
  return verifyCommentPasswordFromApi(commentId, password)
}

export function updateCommentFromApi(commentId: number, payload: CommentUpdatePayload) {
  return http.put<Comment>(`/comments/${commentId}`, payload).then((res) => res.data)
}

export function updateComment(commentId: number, payload: CommentUpdatePayload) {
  return updateCommentFromApi(commentId, payload)
}

export function deleteCommentFromApi(commentId: number, password: string) {
  return http.delete(`/comments/${commentId}`, { data: { password } })
}

export function deleteComment(commentId: number, password: string) {
  return deleteCommentFromApi(commentId, password)
}

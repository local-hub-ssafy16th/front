<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  createComment,
  deleteComment,
  getComments,
  updateComment,
  verifyCommentPassword,
} from '@/api/comments'
import { getApiErrorDetail } from '@/api/errors'
import type { Comment } from '@/types/comment'
import PasswordModal from '@/components/common/PasswordModal.vue'
import { formatDate } from '@/utils/formatDate'

const props = defineProps<{
  postId: number
}>()

const comments = ref<Comment[]>([])
const isLoading = ref(false)
const errorMessage = ref('')

const draftContent = ref('')
const draftPassword = ref('')
const isSubmitting = ref(false)
const submitError = ref('')

const editingId = ref<number | null>(null)
const editContent = ref('')
let editPassword = ''

const passwordModalMode = ref<'edit' | 'delete' | null>(null)
const targetCommentId = ref<number | null>(null)
const passwordSubmitting = ref(false)
const passwordError = ref('')

async function loadComments() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const response = await getComments(props.postId)
    comments.value = response.items
  } catch {
    errorMessage.value = '댓글을 불러오지 못했습니다.'
  } finally {
    isLoading.value = false
  }
}

async function submitComment() {
  const content = draftContent.value.trim()
  if (!content || draftPassword.value.length < 4 || isSubmitting.value) return

  isSubmitting.value = true
  submitError.value = ''
  try {
    await createComment(props.postId, { content, password: draftPassword.value })
    draftContent.value = ''
    draftPassword.value = ''
    await loadComments()
  } catch {
    submitError.value = '댓글 등록에 실패했습니다.'
  } finally {
    isSubmitting.value = false
  }
}

function requestEdit(commentId: number) {
  targetCommentId.value = commentId
  passwordModalMode.value = 'edit'
  passwordError.value = ''
}

function requestDelete(commentId: number) {
  targetCommentId.value = commentId
  passwordModalMode.value = 'delete'
  passwordError.value = ''
}

function closePasswordModal() {
  passwordModalMode.value = null
  passwordError.value = ''
}

async function handlePasswordSubmit(password: string) {
  if (!targetCommentId.value) return
  passwordSubmitting.value = true
  passwordError.value = ''
  try {
    await verifyCommentPassword(targetCommentId.value, password)

    if (passwordModalMode.value === 'edit') {
      const target = comments.value.find((comment) => comment.id === targetCommentId.value)
      editingId.value = targetCommentId.value
      editContent.value = target?.content ?? ''
      editPassword = password
      passwordModalMode.value = null
    } else if (passwordModalMode.value === 'delete') {
      await deleteComment(targetCommentId.value, password)
      passwordModalMode.value = null
      targetCommentId.value = null
      await loadComments()
    }
  } catch (error) {
    const errDetail = getApiErrorDetail(error)
    passwordError.value =
      errDetail?.code === 'PASSWORD_MISMATCH'
        ? '비밀번호가 일치하지 않습니다.'
        : '처리 중 오류가 발생했습니다.'
  } finally {
    passwordSubmitting.value = false
  }
}

async function submitEditComment() {
  if (!editingId.value) return
  const content = editContent.value.trim()
  if (!content) return
  try {
    await updateComment(editingId.value, { content, password: editPassword })
    editingId.value = null
    editPassword = ''
    await loadComments()
  } catch {
    errorMessage.value = '댓글 수정에 실패했습니다.'
  }
}

function cancelEditComment() {
  editingId.value = null
  editPassword = ''
}

onMounted(loadComments)
</script>

<template>
  <section class="flex flex-col gap-3">
    <h3 class="flex items-center gap-1.5 text-sm font-semibold text-brand-700">
      <span>💬</span> 댓글 {{ comments.length }}
    </h3>

    <div v-if="isLoading" class="py-6 text-center text-sm text-gray-400">불러오는 중...</div>
    <p v-else-if="errorMessage" class="text-sm text-red-500">{{ errorMessage }}</p>
    <ul v-else class="flex flex-col gap-2">
      <li
        v-for="comment in comments"
        :key="comment.id"
        class="rounded-xl border border-brand-100 bg-white p-3"
      >
        <template v-if="editingId === comment.id">
          <textarea
            v-model="editContent"
            rows="2"
            maxlength="1000"
            class="w-full resize-none rounded-lg border border-brand-200 px-3 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
          ></textarea>
          <div class="mt-2 flex gap-2">
            <button
              type="button"
              class="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-600"
              @click="cancelEditComment"
            >
              취소
            </button>
            <button
              type="button"
              class="rounded-full bg-brand-500 px-3 py-1 text-xs font-medium text-white"
              @click="submitEditComment"
            >
              저장
            </button>
          </div>
        </template>
        <template v-else>
          <p class="text-sm whitespace-pre-wrap text-gray-700">{{ comment.content }}</p>
          <div class="mt-1.5 flex items-center justify-between">
            <span class="text-xs text-gray-400">{{ formatDate(comment.created_at) }}</span>
            <div class="flex gap-2 text-xs text-gray-400">
              <button type="button" class="hover:text-brand-700" @click="requestEdit(comment.id)">
                수정
              </button>
              <button type="button" class="hover:text-red-500" @click="requestDelete(comment.id)">
                삭제
              </button>
            </div>
          </div>
        </template>
      </li>
    </ul>

    <form
      class="flex flex-col gap-2 rounded-xl border border-brand-100 bg-white p-3"
      @submit.prevent="submitComment"
    >
      <textarea
        v-model="draftContent"
        rows="2"
        maxlength="1000"
        placeholder="댓글을 입력하세요 (1~1000자)"
        class="w-full resize-none rounded-lg border border-brand-200 px-3 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
      ></textarea>
      <div class="flex gap-2">
        <input
          v-model="draftPassword"
          type="password"
          maxlength="20"
          placeholder="비밀번호 (4~20자)"
          class="flex-1 rounded-full border border-brand-200 px-3 py-1.5 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
        />
        <button
          type="submit"
          :disabled="!draftContent.trim() || draftPassword.length < 4 || isSubmitting"
          class="rounded-full bg-gradient-to-b from-brand-400 to-brand-600 px-4 py-1.5 text-sm font-medium text-white shadow-sm disabled:opacity-50"
        >
          {{ isSubmitting ? '등록 중...' : '등록' }}
        </button>
      </div>
      <p v-if="submitError" class="text-xs text-red-500">{{ submitError }}</p>
    </form>

    <PasswordModal
      v-if="passwordModalMode"
      :title="passwordModalMode === 'edit' ? '댓글을 수정하려면 비밀번호를 입력하세요' : '댓글을 삭제하려면 비밀번호를 입력하세요'"
      :is-submitting="passwordSubmitting"
      :error-message="passwordError"
      @submit="handlePasswordSubmit"
      @close="closePasswordModal"
    />
  </section>
</template>

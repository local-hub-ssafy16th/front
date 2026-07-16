<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { PostDetail } from '@/types/post'
import { postCategoryLabel } from '@/constants/postCategory'
import { formatDate } from '@/utils/formatDate'
import { resolveImageUrl } from '@/utils/imageUrl'
import { likePost, unlikePost } from '@/api/posts'
import ShareButtons from '@/components/common/ShareButtons.vue'
import CommentSection from '@/components/board/CommentSection.vue'

const props = defineProps<{
  post: PostDetail | null
  isLoading: boolean
  errorMessage: string
}>()

const emit = defineEmits<{
  back: []
  edit: []
  delete: []
}>()

const shareUrl = computed(() => `${window.location.origin}/?post=${props.post?.id}`)
const shareDescription = computed(() => {
  const content = props.post?.content ?? ''
  return content.length > 80 ? `${content.slice(0, 80)}...` : content
})

const localLiked = ref(false)
const localLikeCount = ref(0)
const isLiking = ref(false)

watch(
  () => props.post,
  (post) => {
    localLiked.value = post?.liked ?? false
    localLikeCount.value = post?.like_count ?? 0
  },
  { immediate: true },
)

async function toggleLike() {
  if (!props.post || isLiking.value) return
  isLiking.value = true
  try {
    const response = localLiked.value
      ? await unlikePost(props.post.id)
      : await likePost(props.post.id)
    localLiked.value = response.liked
    localLikeCount.value = response.like_count
  } catch {
    // 좋아요 실패는 조용히 무시 — 다시 누르면 재시도됨
  } finally {
    isLiking.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-4 p-4">
    <button
      type="button"
      class="w-fit text-sm text-gray-500 hover:text-gray-700"
      @click="emit('back')"
    >
      ← 목록으로
    </button>

    <div v-if="isLoading" class="py-16 text-center text-sm text-gray-400">불러오는 중...</div>
    <div v-else-if="errorMessage" class="flex flex-col items-center gap-3 py-16">
      <p class="text-sm text-red-500">{{ errorMessage }}</p>
      <button
        type="button"
        class="rounded-full bg-gradient-to-b from-brand-400 to-brand-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-brand-900/20"
        @click="emit('back')"
      >
        목록으로
      </button>
    </div>
    <div v-else-if="post" class="flex flex-col gap-3">
      <span class="w-fit rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">
        {{ postCategoryLabel(post.category) }}
      </span>
      <h3 class="text-lg font-bold text-gray-900">{{ post.title }}</h3>
      <div class="flex items-center gap-3 text-xs text-gray-400">
        <span>{{ formatDate(post.created_at) }}</span>
        <span>👁 조회 {{ post.view_count }}</span>
        <span>💬 댓글 {{ post.comment_count }}</span>
      </div>

      <div v-if="post.images.length" class="grid grid-cols-3 gap-2">
        <div
          v-for="image in post.images"
          :key="image.id"
          class="aspect-square overflow-hidden rounded-xl bg-brand-50"
        >
          <img
            :src="resolveImageUrl(image.url)"
            :alt="post.title"
            class="h-full w-full object-cover"
          />
        </div>
      </div>

      <p class="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">{{ post.content }}</p>

      <button
        type="button"
        :disabled="isLiking"
        class="flex w-fit items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors"
        :class="
          localLiked
            ? 'border-red-200 bg-red-50 text-red-500'
            : 'border-gray-200 text-gray-500 hover:bg-gray-50'
        "
        @click="toggleLike"
      >
        <span>{{ localLiked ? '❤️' : '🤍' }}</span> 좋아요 {{ localLikeCount }}
      </button>

      <ShareButtons :title="post.title" :description="shareDescription" :url="shareUrl" />

      <div class="mt-2 flex gap-2">
        <button
          type="button"
          class="rounded-full border border-brand-200 px-4 py-2 text-sm text-brand-700 hover:bg-brand-50"
          @click="emit('edit')"
        >
          수정
        </button>
        <button
          type="button"
          class="rounded-full border border-red-200 px-4 py-2 text-sm text-red-500 hover:bg-red-50"
          @click="emit('delete')"
        >
          삭제
        </button>
      </div>

      <div class="mt-4 border-t border-brand-100 pt-4">
        <CommentSection :post-id="post.id" />
      </div>
    </div>
  </div>
</template>

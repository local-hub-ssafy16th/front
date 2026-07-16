<script setup lang="ts">
import { computed } from 'vue'
import type { PostDetail } from '@/types/post'
import { postCategoryLabel } from '@/constants/postCategory'
import { formatDate } from '@/utils/formatDate'
import ShareButtons from '@/components/common/ShareButtons.vue'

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
      <p class="text-xs text-gray-400">{{ formatDate(post.created_at) }}</p>
      <p class="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">{{ post.content }}</p>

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
    </div>
  </div>
</template>

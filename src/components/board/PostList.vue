<script setup lang="ts">
import type { PostListItem } from '@/types/post'
import { postCategoryLabel } from '@/constants/postCategory'
import { formatDate } from '@/utils/formatDate'
import { resolveImageUrl } from '@/utils/imageUrl'

defineProps<{
  posts: PostListItem[]
  isLoading: boolean
}>()

const emit = defineEmits<{
  select: [id: number]
}>()
</script>

<template>
  <div v-if="isLoading" class="py-12 text-center text-sm text-gray-400">불러오는 중...</div>
  <div v-else-if="posts.length === 0" class="py-12 text-center text-sm text-gray-400">
    게시글이 없습니다.
  </div>
  <ul v-else class="flex flex-col gap-2">
    <li
      v-for="post in posts"
      :key="post.id"
      class="flex cursor-pointer items-center gap-3 rounded-xl border border-brand-100 bg-white px-4 py-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/10"
      @click="emit('select', post.id)"
    >
      <div
        v-if="post.thumbnail_url"
        class="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-brand-50"
      >
        <img
          :src="resolveImageUrl(post.thumbnail_url)"
          :alt="post.title"
          class="h-full w-full object-cover"
        />
      </div>

      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <span
          class="w-fit rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700"
        >
          {{ postCategoryLabel(post.category) }}
        </span>
        <span class="truncate text-sm font-medium text-gray-800">{{ post.title }}</span>
        <div class="flex items-center gap-2.5 text-xs text-gray-400">
          <span>👁 {{ post.view_count }}</span>
          <span>❤️ {{ post.like_count }}</span>
          <span>💬 {{ post.comment_count }}</span>
        </div>
      </div>

      <span class="shrink-0 self-start text-xs text-gray-400">{{ formatDate(post.created_at) }}</span>
    </li>
  </ul>
</template>

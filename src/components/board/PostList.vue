<script setup lang="ts">
import type { PostListItem } from '@/types/post'
import { postCategoryLabel } from '@/constants/postCategory'
import { formatDate } from '@/utils/formatDate'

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
      class="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-brand-100 bg-white px-4 py-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/10"
      @click="emit('select', post.id)"
    >
      <div class="flex min-w-0 flex-col gap-1">
        <span class="w-fit rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">
          {{ postCategoryLabel(post.category) }}
        </span>
        <span class="truncate text-sm font-medium text-gray-800">{{ post.title }}</span>
      </div>
      <span class="shrink-0 text-xs text-gray-400">{{ formatDate(post.created_at) }}</span>
    </li>
  </ul>
</template>

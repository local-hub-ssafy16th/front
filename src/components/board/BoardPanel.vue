<script setup lang="ts">
interface Post {
  id: number
  title: string
  author: string
}

const posts: Post[] = [
  { id: 1, title: '이번 주 동네 청소 같이 하실 분?', author: '주민A' },
  { id: 2, title: '분리수거 요일 바뀌었나요?', author: '주민B' },
]
</script>

<template>
  <section class="flex flex-col gap-4 p-4">
    <h2 class="flex items-center gap-1.5 text-lg font-semibold text-brand-700">
      <span>💬</span> 게시판
    </h2>
    <ul class="flex flex-col gap-2">
      <li
        v-for="post in posts"
        :key="post.id"
        class="flex items-center justify-between rounded-xl border border-brand-100 bg-white px-4 py-3 shadow-sm"
      >
        <span class="text-sm font-medium text-gray-800">{{ post.title }}</span>
        <span class="text-xs text-gray-400">{{ post.author }}</span>
      </li>
    </ul>
  </section>
</template>

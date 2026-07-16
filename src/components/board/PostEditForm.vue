<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PostDetail } from '@/types/post'

const props = defineProps<{
  post: PostDetail
  isSubmitting: boolean
  errorMessage: string
}>()

const emit = defineEmits<{
  submit: [payload: { title: string; content: string }]
  cancel: []
}>()

const title = ref(props.post.title)
const content = ref(props.post.content)

const isValid = computed(
  () =>
    title.value.trim().length >= 1 &&
    title.value.length <= 200 &&
    content.value.trim().length >= 1 &&
    content.value.length <= 5000,
)

function handleSubmit() {
  if (!isValid.value || props.isSubmitting) return
  emit('submit', { title: title.value.trim(), content: content.value.trim() })
}
</script>

<template>
  <form class="flex flex-col gap-3 p-4" @submit.prevent="handleSubmit">
    <h2 class="flex items-center gap-1.5 text-lg font-semibold text-brand-700">
      <span>✏️</span> 글 수정
    </h2>

    <div class="flex flex-col gap-1">
      <input
        v-model="title"
        type="text"
        maxlength="200"
        placeholder="제목 (1~200자)"
        class="rounded-xl border border-brand-200 px-4 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
      />
      <span class="self-end text-xs text-gray-400">{{ title.length }}/200</span>
    </div>

    <div class="flex flex-col gap-1">
      <textarea
        v-model="content"
        rows="8"
        maxlength="5000"
        placeholder="내용 (1~5000자)"
        class="resize-none rounded-xl border border-brand-200 px-4 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
      ></textarea>
      <span class="self-end text-xs text-gray-400">{{ content.length }}/5000</span>
    </div>

    <p v-if="errorMessage" class="text-sm text-red-500">{{ errorMessage }}</p>

    <div class="mt-2 flex gap-2">
      <button
        type="button"
        class="flex-1 rounded-full border border-gray-200 py-2 text-sm text-gray-600"
        @click="emit('cancel')"
      >
        취소
      </button>
      <button
        type="submit"
        :disabled="!isValid || isSubmitting"
        class="flex-1 rounded-full bg-gradient-to-b from-brand-400 to-brand-600 py-2 text-sm font-medium text-white shadow-md shadow-brand-900/20 transition-shadow hover:shadow-lg disabled:opacity-50 disabled:shadow-none"
      >
        {{ isSubmitting ? '저장 중...' : '저장' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
defineProps<{
  page: number
  totalPages: number
}>()

const emit = defineEmits<{
  'update:page': [page: number]
}>()
</script>

<template>
  <div v-if="totalPages > 1" class="flex items-center justify-center gap-3 py-4">
    <button
      type="button"
      class="rounded-full border border-brand-200 px-3 py-1 text-sm text-brand-700 hover:bg-brand-50 disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-transparent"
      :disabled="page <= 1"
      @click="emit('update:page', page - 1)"
    >
      이전
    </button>
    <span class="text-sm text-gray-500">{{ page }} / {{ totalPages }}</span>
    <button
      type="button"
      class="rounded-full border border-brand-200 px-3 py-1 text-sm text-brand-700 hover:bg-brand-50 disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-transparent"
      :disabled="page >= totalPages"
      @click="emit('update:page', page + 1)"
    >
      다음
    </button>
  </div>
</template>

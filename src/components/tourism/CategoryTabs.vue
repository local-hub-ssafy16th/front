<script setup lang="ts">
import type { TourismCategory } from '@/constants/tourismCategory'

defineProps<{
  categories: TourismCategory[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [contentTypeId: string]
}>()
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="category in categories"
      :key="category.content_type_id"
      type="button"
      class="rounded-full border px-3 py-1 text-sm transition-colors"
      :class="
        modelValue === category.content_type_id
          ? 'border-brand-500 bg-brand-500 text-white'
          : 'border-brand-200 text-brand-700/80 hover:border-brand-400'
      "
      @click="emit('update:modelValue', category.content_type_id)"
    >
      {{ category.icon }} {{ category.name }}
    </button>
  </div>
</template>

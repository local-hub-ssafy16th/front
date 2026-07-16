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
      class="rounded-full border px-3 py-1 text-sm transition-all duration-200"
      :class="
        modelValue === category.content_type_id
          ? 'border-transparent bg-gradient-to-b from-brand-400 to-brand-600 text-white shadow-md shadow-brand-900/20'
          : 'border-brand-200 text-brand-700/80 hover:border-brand-400 hover:bg-brand-50'
      "
      @click="emit('update:modelValue', category.content_type_id)"
    >
      {{ category.icon }} {{ category.name }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Sigungu } from '@/constants/sigungu'

defineProps<{
  regions: Sigungu[]
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [code: string]
}>()
</script>

<template>
  <select
    class="w-fit rounded-full border border-brand-200 px-3 py-2 text-sm text-brand-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
    :value="modelValue"
    @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <option value="">전체 지역</option>
    <option v-for="region in regions" :key="region.code" :value="region.code">
      {{ region.name }}
    </option>
  </select>
</template>

<script setup lang="ts">
import type { LocationListItem } from '@/types/location'
import LocationCard from './LocationCard.vue'

defineProps<{
  locations: LocationListItem[]
  isLoading: boolean
}>()

const emit = defineEmits<{
  select: [contentId: string]
}>()
</script>

<template>
  <div v-if="isLoading" class="py-12 text-center text-sm text-gray-400">불러오는 중...</div>
  <div
    v-else-if="locations.length === 0"
    class="py-12 text-center text-sm text-gray-400"
  >
    조건에 맞는 정보가 없습니다.
  </div>
  <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <LocationCard
      v-for="location in locations"
      :key="location.content_id"
      :location="location"
      @select="emit('select', $event)"
    />
  </div>
</template>

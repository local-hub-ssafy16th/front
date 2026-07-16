<script setup lang="ts">
import type { LocationListItem } from '@/types/location'

defineProps<{
  location: LocationListItem
}>()

const emit = defineEmits<{
  select: [contentId: string]
}>()
</script>

<template>
  <article
    class="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10"
    @click="emit('select', location.content_id)"
  >
    <div class="aspect-video w-full overflow-hidden bg-brand-50">
      <img
        v-if="location.firstimage"
        :src="location.firstimage"
        :alt="location.title"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <div v-else class="flex h-full w-full items-center justify-center text-3xl">
        🏘️
      </div>
    </div>
    <div class="flex flex-col gap-1.5 p-3">
      <p class="font-semibold text-gray-800">{{ location.title }}</p>
      <span
        v-if="location.sigungu_name"
        class="w-fit rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700"
      >
        {{ location.sigungu_name }}
      </span>
      <p v-if="location.addr1" class="text-sm text-gray-500">{{ location.addr1 }}</p>
    </div>
  </article>
</template>

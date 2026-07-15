<script setup lang="ts">
defineProps<{
  tabs: { key: string; label: string }[]
  modelValue: string
}>()

defineEmits<{
  'update:modelValue': [key: string]
}>()
</script>

<template>
  <nav class="flex gap-1 rounded-full bg-brand-100/70 p-1">
    <button
      v-for="tab in tabs"
      :key="tab.key"
      type="button"
      class="flex-1 rounded-full py-2 text-sm font-medium transition-colors"
      :class="
        modelValue === tab.key
          ? 'bg-brand-500 text-white shadow-sm'
          : 'text-brand-700/70 hover:text-brand-700'
      "
      @click="$emit('update:modelValue', tab.key)"
    >
      {{ tab.label }}
    </button>
  </nav>
</template>

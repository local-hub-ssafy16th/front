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
  <nav class="flex gap-1 rounded-full bg-brand-100/60 p-1 ring-1 ring-brand-100">
    <button
      v-for="tab in tabs"
      :key="tab.key"
      type="button"
      class="flex-1 rounded-full py-2 text-sm font-medium transition-all duration-200"
      :class="
        modelValue === tab.key
          ? 'bg-gradient-to-b from-brand-400 to-brand-600 text-white shadow-md shadow-brand-900/20'
          : 'text-brand-700/70 hover:bg-white/60 hover:text-brand-700'
      "
      @click="$emit('update:modelValue', tab.key)"
    >
      {{ tab.label }}
    </button>
  </nav>
</template>

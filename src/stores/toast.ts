import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastStore = defineStore('toast', () => {
  const message = ref('')
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  function show(text: string, durationMs = 2500) {
    message.value = text
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => {
      message.value = ''
    }, durationMs)
  }

  return { message, show }
})

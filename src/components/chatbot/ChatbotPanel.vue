<script setup lang="ts">
import { ref } from 'vue'

interface Message {
  id: number
  role: 'bot' | 'user'
  text: string
}

const messages = ref<Message[]>([
  { id: 1, role: 'bot', text: '안녕하세요! 방네봇이에요 📣 동네 소식이 궁금하면 뭐든 물어보세요!' },
])
const draft = ref('')

function send() {
  const text = draft.value.trim()
  if (!text) return
  messages.value.push({ id: Date.now(), role: 'user', text })
  draft.value = ''
}
</script>

<template>
  <section class="flex h-full flex-col p-4">
    <h2 class="mb-4 flex items-center gap-1.5 text-lg font-semibold text-brand-700">
      <span>📣</span> 방네봇
    </h2>
    <div class="flex-1 space-y-2 overflow-y-auto">
      <p
        v-for="message in messages"
        :key="message.id"
        class="w-fit max-w-[80%] rounded-2xl px-3 py-2 text-sm"
        :class="
          message.role === 'bot'
            ? 'bg-brand-50 text-gray-800'
            : 'ml-auto bg-brand-500 text-white'
        "
      >
        {{ message.text }}
      </p>
    </div>
    <form class="mt-4 flex gap-2" @submit.prevent="send">
      <input
        v-model="draft"
        type="text"
        placeholder="메시지를 입력하세요"
        class="flex-1 rounded-full border border-brand-200 px-4 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
      />
      <button
        type="submit"
        class="rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
      >
        전송
      </button>
    </form>
  </section>
</template>

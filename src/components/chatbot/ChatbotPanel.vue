<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { sendChatMessage } from '@/api/chat'
import type { LocationRef, PostRef } from '@/types/chat'
import LocationDetailModal from '@/components/tourism/LocationDetailModal.vue'

interface DisplayMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  references?: LocationRef[]
  postReferences?: PostRef[]
}

const messages = ref<DisplayMessage[]>([
  {
    id: 0,
    role: 'assistant',
    content: '안녕하세요! 방네봇이에요 📣 동네 소식이 궁금하면 뭐든 물어보세요!',
  },
])
const draft = ref('')
const isSending = ref(false)
const errorMessage = ref('')
const selectedContentId = ref<string | null>(null)
const messageListEl = ref<HTMLDivElement | null>(null)

async function scrollToBottom() {
  await nextTick()
  messageListEl.value?.scrollTo({ top: messageListEl.value.scrollHeight })
}

async function send() {
  const text = draft.value.trim()
  if (!text || isSending.value) return

  const history = messages.value.map((message) => ({
    role: message.role,
    content: message.content,
  }))

  messages.value.push({ id: Date.now(), role: 'user', content: text })
  draft.value = ''
  errorMessage.value = ''
  isSending.value = true
  scrollToBottom()

  try {
    const response = await sendChatMessage({ message: text, history })
    messages.value.push({
      id: Date.now() + 1,
      role: 'assistant',
      content: response.reply,
      references: response.references,
      postReferences: response.post_references,
    })
  } catch {
    errorMessage.value = '잠시 후 다시 시도해주세요.'
  } finally {
    isSending.value = false
    scrollToBottom()
  }
}
</script>

<template>
  <section class="flex h-full flex-col p-4">
    <h2 class="mb-4 flex items-center gap-1.5 text-lg font-semibold text-brand-700">
      <span>📣</span> 방네봇
    </h2>

    <div ref="messageListEl" class="flex-1 space-y-3 overflow-y-auto">
      <div v-for="message in messages" :key="message.id" class="flex flex-col gap-1.5">
        <p
          class="w-fit max-w-[80%] rounded-2xl px-3 py-2 text-sm"
          :class="
            message.role === 'assistant'
              ? 'bg-brand-50 text-gray-800'
              : 'ml-auto bg-brand-500 text-white'
          "
        >
          {{ message.content }}
        </p>

        <div v-if="message.references?.length" class="flex flex-wrap gap-1.5">
          <button
            v-for="location in message.references"
            :key="location.content_id"
            type="button"
            class="rounded-full border border-brand-200 px-2.5 py-1 text-xs text-brand-700 hover:bg-brand-50"
            @click="selectedContentId = location.content_id"
          >
            📍 {{ location.title }}
          </button>
        </div>

        <div v-if="message.postReferences?.length" class="flex flex-wrap gap-1.5">
          <span
            v-for="postRef in message.postReferences"
            :key="postRef.id"
            class="rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-500"
          >
            💬 {{ postRef.title }}
          </span>
        </div>
      </div>

      <p v-if="isSending" class="w-fit rounded-2xl bg-brand-50 px-3 py-2 text-sm text-gray-400">
        방네봇이 답변을 작성 중이에요...
      </p>
      <p v-if="errorMessage" class="text-sm text-red-500">{{ errorMessage }}</p>
    </div>

    <form class="mt-4 flex gap-2" @submit.prevent="send">
      <input
        v-model="draft"
        type="text"
        placeholder="메시지를 입력하세요"
        :disabled="isSending"
        class="flex-1 rounded-full border border-brand-200 px-4 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none disabled:opacity-60"
      />
      <button
        type="submit"
        :disabled="isSending || !draft.trim()"
        class="rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
      >
        전송
      </button>
    </form>

    <LocationDetailModal :content-id="selectedContentId" @close="selectedContentId = null" />
  </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  title: string
  isSubmitting: boolean
  errorMessage: string
}>()

const emit = defineEmits<{
  submit: [password: string]
  close: []
}>()

const password = ref('')

watch(
  () => props.errorMessage,
  () => {
    password.value = ''
  },
)

function handleSubmit() {
  if (!password.value || props.isSubmitting) return
  emit('submit', password.value)
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    @click.self="emit('close')"
  >
    <div class="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl shadow-black/20">
      <h3 class="text-base font-bold text-gray-900">{{ title }}</h3>
      <form class="mt-4 flex flex-col gap-2" @submit.prevent="handleSubmit">
        <input
          v-model="password"
          type="password"
          placeholder="비밀번호 4~20자"
          autofocus
          class="rounded-full border border-brand-200 px-4 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
        />
        <p v-if="errorMessage" class="text-xs text-red-500">{{ errorMessage }}</p>

        <div class="mt-2 flex gap-2">
          <button
            type="button"
            class="flex-1 rounded-full border border-gray-200 py-2 text-sm text-gray-600"
            @click="emit('close')"
          >
            취소
          </button>
          <button
            type="submit"
            :disabled="!password || isSubmitting"
            class="flex-1 rounded-full bg-gradient-to-b from-brand-400 to-brand-600 py-2 text-sm font-medium text-white shadow-md shadow-brand-900/20 transition-shadow hover:shadow-lg disabled:opacity-50 disabled:shadow-none"
          >
            {{ isSubmitting ? '확인 중...' : '확인' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

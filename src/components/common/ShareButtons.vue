<script setup lang="ts">
import { shareToKakao } from '@/utils/kakaoShare'
import { useToastStore } from '@/stores/toast'

const props = defineProps<{
  title: string
  description?: string
  url: string
}>()

const toastStore = useToastStore()

async function copyLink() {
  try {
    await navigator.clipboard.writeText(props.url)
    toastStore.show('링크가 복사되었습니다.')
  } catch {
    toastStore.show('링크 복사에 실패했습니다.')
  }
}

async function shareKakao() {
  try {
    await shareToKakao({
      title: props.title,
      description: props.description ?? '',
      url: props.url,
    })
  } catch {
    try {
      await navigator.clipboard.writeText(props.url)
      toastStore.show('카카오톡 공유에 실패해 링크를 복사했습니다.')
    } catch {
      toastStore.show('카카오톡 공유에 실패했습니다.')
    }
  }
}
</script>

<template>
  <div class="flex gap-2">
    <button
      type="button"
      class="rounded-full border border-brand-200 px-4 py-2 text-sm text-brand-700 hover:bg-brand-50"
      @click="copyLink"
    >
      🔗 링크 복사
    </button>
    <button
      type="button"
      class="rounded-full bg-[#FEE500] px-4 py-2 text-sm font-medium text-[#191600] hover:brightness-95"
      @click="shareKakao"
    >
      💬 카카오톡 공유
    </button>
  </div>
</template>

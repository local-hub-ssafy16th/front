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
  if (navigator.share) {
    try {
      await navigator.share({
        title: props.title,
        text: props.description,
        url: props.url,
      })
      return
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
    }
  }

  const isOwnSite = props.url.startsWith(window.location.origin)

  if (!isOwnSite) {
    try {
      await navigator.clipboard.writeText(props.url)
      toastStore.show('링크를 복사했습니다. 카카오톡에 붙여넣어 공유해보세요.')
    } catch {
      toastStore.show('링크 복사에 실패했습니다.')
    }
    return
  }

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
      class="rounded-full bg-gradient-to-b from-brand-400 to-brand-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-brand-900/20 transition-shadow hover:shadow-lg"
      @click="shareKakao"
    >
      📤 공유하기
    </button>
  </div>
</template>

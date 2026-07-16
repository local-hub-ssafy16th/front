<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getLocationDetail } from '@/api/locations'
import type { LocationDetail } from '@/types/location'
import ShareButtons from '@/components/common/ShareButtons.vue'

const props = defineProps<{
  contentId: string | null
}>()

const emit = defineEmits<{
  close: []
}>()

const router = useRouter()

const detail = ref<LocationDetail | null>(null)
const isLoading = ref(false)
const errorMessage = ref('')

const shareDescription = computed(() => detail.value?.addr1 ?? detail.value?.content_type_name ?? '')
const shareUrl = computed(() => {
  const current = detail.value
  if (current && current.mapx != null && current.mapy != null) {
    return `https://map.kakao.com/link/map/${encodeURIComponent(current.title)},${current.mapy},${current.mapx}`
  }
  return `${window.location.origin}/?location=${props.contentId}`
})

watch(
  () => props.contentId,
  async (contentId) => {
    detail.value = null
    errorMessage.value = ''
    router.replace({ query: contentId ? { location: contentId } : {} })
    if (!contentId) return
    isLoading.value = true
    try {
      detail.value = await getLocationDetail(contentId)
    } catch {
      errorMessage.value = '정보를 불러오지 못했습니다.'
    } finally {
      isLoading.value = false
    }
  },
)
</script>

<template>
  <div
    v-if="contentId"
    class="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
    @click.self="emit('close')"
  >
    <div
      class="flex max-h-[90vh] w-full max-w-lg flex-col overflow-y-auto rounded-t-3xl bg-white shadow-2xl shadow-black/30 sm:rounded-3xl"
    >
      <div v-if="isLoading" class="py-20 text-center text-sm text-gray-400">불러오는 중...</div>
      <p v-else-if="errorMessage" class="py-20 text-center text-sm text-red-500">
        {{ errorMessage }}
      </p>
      <div v-else-if="detail" class="flex flex-col">
        <div class="aspect-video w-full bg-brand-50">
          <img
            v-if="detail.firstimage"
            :src="detail.firstimage"
            :alt="detail.title"
            class="h-full w-full object-cover"
          />
          <div v-else class="flex h-full w-full items-center justify-center text-4xl">🏘️</div>
        </div>

        <div class="flex flex-col gap-3 p-5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span
                class="w-fit rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700"
              >
                {{ detail.content_type_name }}
              </span>
              <h3 class="mt-1 text-lg font-bold text-gray-900">{{ detail.title }}</h3>
            </div>
            <button
              type="button"
              class="shrink-0 rounded-full p-1.5 text-gray-400 hover:bg-gray-100"
              @click="emit('close')"
            >
              ✕
            </button>
          </div>

          <p v-if="detail.addr1" class="text-sm text-gray-600">
            📍 {{ detail.addr1 }}<span v-if="detail.zipcode"> ({{ detail.zipcode }})</span>
          </p>
          <p v-if="detail.tel" class="text-sm text-gray-600">☎️ {{ detail.tel }}</p>

          <ShareButtons :title="detail.title" :description="shareDescription" :url="shareUrl" />

          <div class="mt-2 rounded-xl bg-brand-50 p-3 text-xs leading-relaxed text-gray-500">
            <p>이 서비스는 {{ detail.source.provider }} {{ detail.source.dataset }}의 데이터를 활용하였습니다.</p>
            <p>
              출처:
              <a
                :href="detail.source.url"
                target="_blank"
                rel="noopener"
                class="underline"
              >{{ detail.source.url }}</a>
            </p>
            <p>라이선스: {{ detail.source.license }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

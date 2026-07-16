<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { PostDetail } from '@/types/post'
import { resolveImageUrl } from '@/utils/imageUrl'

const MAX_IMAGES = 3

const props = defineProps<{
  post: PostDetail
  isSubmitting: boolean
  errorMessage: string
}>()

const emit = defineEmits<{
  submit: [payload: { title: string; content: string; keepImageIds: number[]; images: File[] }]
  cancel: []
}>()

const title = ref(props.post.title)
const content = ref(props.post.content)
const existingImages = ref([...props.post.images])
const newImages = ref<File[]>([])
const newImagePreviews = ref<string[]>([])

const totalImageCount = computed(() => existingImages.value.length + newImages.value.length)

const isValid = computed(
  () =>
    title.value.trim().length >= 1 &&
    title.value.length <= 200 &&
    content.value.trim().length >= 1 &&
    content.value.length <= 5000,
)

function removeExistingImage(imageId: number) {
  existingImages.value = existingImages.value.filter((image) => image.id !== imageId)
}

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  const toAdd = files.slice(0, Math.max(MAX_IMAGES - totalImageCount.value, 0))

  newImages.value = [...newImages.value, ...toAdd]
  newImagePreviews.value = [
    ...newImagePreviews.value,
    ...toAdd.map((file) => URL.createObjectURL(file)),
  ]
  input.value = ''
}

function removeNewImage(index: number) {
  URL.revokeObjectURL(newImagePreviews.value[index])
  newImages.value.splice(index, 1)
  newImagePreviews.value.splice(index, 1)
}

onBeforeUnmount(() => {
  newImagePreviews.value.forEach((url) => URL.revokeObjectURL(url))
})

function handleSubmit() {
  if (!isValid.value || props.isSubmitting) return
  emit('submit', {
    title: title.value.trim(),
    content: content.value.trim(),
    keepImageIds: existingImages.value.map((image) => image.id),
    images: newImages.value,
  })
}
</script>

<template>
  <form class="flex flex-col gap-3 p-4" @submit.prevent="handleSubmit">
    <h2 class="flex items-center gap-1.5 text-lg font-semibold text-brand-700">
      <span>✏️</span> 글 수정
    </h2>

    <div class="flex flex-col gap-1">
      <input
        v-model="title"
        type="text"
        maxlength="200"
        placeholder="제목 (1~200자)"
        class="rounded-xl border border-brand-200 px-4 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
      />
      <span class="self-end text-xs text-gray-400">{{ title.length }}/200</span>
    </div>

    <div class="flex flex-col gap-1">
      <textarea
        v-model="content"
        rows="8"
        maxlength="5000"
        placeholder="내용 (1~5000자)"
        class="resize-none rounded-xl border border-brand-200 px-4 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
      ></textarea>
      <span class="self-end text-xs text-gray-400">{{ content.length }}/5000</span>
    </div>

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-gray-600">
        사진 첨부 (최대 {{ MAX_IMAGES }}장, 장당 2MB)
      </label>

      <div v-if="existingImages.length || newImagePreviews.length" class="flex flex-wrap gap-2">
        <div
          v-for="image in existingImages"
          :key="`existing-${image.id}`"
          class="relative h-20 w-20 overflow-hidden rounded-lg border border-brand-100"
        >
          <img :src="resolveImageUrl(image.url)" class="h-full w-full object-cover" />
          <button
            type="button"
            class="absolute top-1 right-1 rounded-full bg-black/60 px-1.5 text-xs text-white"
            @click="removeExistingImage(image.id)"
          >
            ✕
          </button>
        </div>
        <div
          v-for="(preview, index) in newImagePreviews"
          :key="preview"
          class="relative h-20 w-20 overflow-hidden rounded-lg border border-brand-100"
        >
          <img :src="preview" class="h-full w-full object-cover" />
          <button
            type="button"
            class="absolute top-1 right-1 rounded-full bg-black/60 px-1.5 text-xs text-white"
            @click="removeNewImage(index)"
          >
            ✕
          </button>
        </div>
      </div>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        :disabled="totalImageCount >= MAX_IMAGES"
        class="text-sm text-gray-600"
        @change="handleFileChange"
      />
    </div>

    <p v-if="errorMessage" class="text-sm text-red-500">{{ errorMessage }}</p>

    <div class="mt-2 flex gap-2">
      <button
        type="button"
        class="flex-1 rounded-full border border-gray-200 py-2 text-sm text-gray-600"
        @click="emit('cancel')"
      >
        취소
      </button>
      <button
        type="submit"
        :disabled="!isValid || isSubmitting"
        class="flex-1 rounded-full bg-gradient-to-b from-brand-400 to-brand-600 py-2 text-sm font-medium text-white shadow-md shadow-brand-900/20 transition-shadow hover:shadow-lg disabled:opacity-50 disabled:shadow-none"
      >
        {{ isSubmitting ? '저장 중...' : '저장' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { PostCategory, PostCreatePayload } from '@/types/post'
import { POST_CATEGORIES } from '@/constants/postCategory'

const MAX_IMAGES = 3

const props = defineProps<{
  isSubmitting: boolean
  errorMessage: string
}>()

const emit = defineEmits<{
  submit: [payload: PostCreatePayload]
  cancel: []
}>()

const categoryOptions = POST_CATEGORIES.filter((option) => option.value !== '') as {
  value: PostCategory
  label: string
}[]

const category = ref<PostCategory>(categoryOptions[0].value)
const title = ref('')
const content = ref('')
const password = ref('')
const images = ref<File[]>([])
const imagePreviews = ref<string[]>([])

const isValid = computed(
  () =>
    title.value.trim().length >= 1 &&
    title.value.length <= 200 &&
    content.value.trim().length >= 1 &&
    content.value.length <= 5000 &&
    password.value.length >= 4 &&
    password.value.length <= 20,
)

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  const toAdd = files.slice(0, Math.max(MAX_IMAGES - images.value.length, 0))

  images.value = [...images.value, ...toAdd]
  imagePreviews.value = [...imagePreviews.value, ...toAdd.map((file) => URL.createObjectURL(file))]
  input.value = ''
}

function removeImage(index: number) {
  URL.revokeObjectURL(imagePreviews.value[index])
  images.value.splice(index, 1)
  imagePreviews.value.splice(index, 1)
}

onBeforeUnmount(() => {
  imagePreviews.value.forEach((url) => URL.revokeObjectURL(url))
})

function handleSubmit() {
  if (!isValid.value || props.isSubmitting) return
  emit('submit', {
    category: category.value,
    title: title.value.trim(),
    content: content.value.trim(),
    password: password.value,
    images: images.value,
  })
}
</script>

<template>
  <form class="flex flex-col gap-3 p-4" @submit.prevent="handleSubmit">
    <h2 class="flex items-center gap-1.5 text-lg font-semibold text-brand-700">
      <span>✏️</span> 글쓰기
    </h2>

    <select
      v-model="category"
      class="w-fit rounded-full border border-brand-200 px-3 py-2 text-sm text-brand-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
    >
      <option v-for="option in categoryOptions" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>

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

    <input
      v-model="password"
      type="password"
      maxlength="20"
      placeholder="수정·삭제용 비밀번호 (4~20자)"
      class="rounded-full border border-brand-200 px-4 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
    />

    <div class="flex flex-col gap-2">
      <label class="text-sm font-medium text-gray-600">
        사진 첨부 (최대 {{ MAX_IMAGES }}장, 장당 2MB)
      </label>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        :disabled="images.length >= MAX_IMAGES"
        class="text-sm text-gray-600"
        @change="handleFileChange"
      />
      <div v-if="imagePreviews.length" class="flex flex-wrap gap-2">
        <div
          v-for="(preview, index) in imagePreviews"
          :key="preview"
          class="relative h-20 w-20 overflow-hidden rounded-lg border border-brand-100"
        >
          <img :src="preview" class="h-full w-full object-cover" />
          <button
            type="button"
            class="absolute top-1 right-1 rounded-full bg-black/60 px-1.5 text-xs text-white"
            @click="removeImage(index)"
          >
            ✕
          </button>
        </div>
      </div>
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
        {{ isSubmitting ? '등록 중...' : '등록' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { createPost, deletePost, getPost, getPosts, updatePost, verifyPostPassword } from '@/api/posts'
import { getApiErrorDetail } from '@/api/errors'
import type {
  PostCategory,
  PostCreatePayload,
  PostDetail,
  PostListItem,
  PostSearchScope,
  PostSortOption,
} from '@/types/post'
import { POST_CATEGORIES } from '@/constants/postCategory'
import { usePagination } from '@/composables/usePagination'
import PostList from './PostList.vue'
import PostDetailView from './PostDetailView.vue'
import PostWriteForm from './PostWriteForm.vue'
import PostEditForm from './PostEditForm.vue'
import PasswordModal from '@/components/common/PasswordModal.vue'
import Pagination from '@/components/common/Pagination.vue'

type BoardView = 'list' | 'detail' | 'write' | 'edit'

const route = useRoute()
const router = useRouter()

const view = ref<BoardView>('list')
const activeCategory = ref<PostCategory | ''>('')
const keyword = ref('')
const keywordInput = ref('')
const searchScope = ref<PostSearchScope>('all')
const sortOption = ref<PostSortOption>('latest')
const posts = ref<PostListItem[]>([])
const isLoading = ref(false)
const errorMessage = ref('')

const { page, size, totalPages, setResult } = usePagination(10)

const selectedPostId = ref<number | null>(null)
const detail = ref<PostDetail | null>(null)
const detailLoading = ref(false)
const detailError = ref('')

const isCreating = ref(false)
const createError = ref('')

const isUpdating = ref(false)
const updateError = ref('')

const passwordModalMode = ref<'edit' | 'delete' | null>(null)
const passwordSubmitting = ref(false)
const passwordError = ref('')
const verifiedPassword = ref('')

async function loadPosts() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const response = await getPosts({
      category: activeCategory.value || undefined,
      keyword: keyword.value || undefined,
      search_scope: searchScope.value,
      sort: sortOption.value,
      page: page.value,
      size: size.value,
    })
    posts.value = response.items
    setResult(response)
  } catch {
    errorMessage.value = '게시글을 불러오지 못했습니다.'
  } finally {
    isLoading.value = false
  }
}

function selectCategory(value: PostCategory | '') {
  activeCategory.value = value
  page.value = 1
  loadPosts()
}

function submitSearch() {
  keyword.value = keywordInput.value.trim()
  page.value = 1
  loadPosts()
}

function changeSearchScope(value: PostSearchScope) {
  searchScope.value = value
  page.value = 1
  loadPosts()
}

function changeSort(value: PostSortOption) {
  sortOption.value = value
  page.value = 1
  loadPosts()
}

function changePage(target: number) {
  page.value = target
  loadPosts()
}

async function openDetail(id: number) {
  selectedPostId.value = id
  view.value = 'detail'
  detail.value = null
  detailError.value = ''
  detailLoading.value = true
  router.replace({ query: { post: String(id) } })
  try {
    detail.value = await getPost(id)
  } catch (error) {
    const errDetail = getApiErrorDetail(error)
    detailError.value =
      errDetail?.code === 'POST_NOT_FOUND'
        ? '존재하지 않는 게시글입니다.'
        : '게시글을 불러오지 못했습니다.'
  } finally {
    detailLoading.value = false
  }
}

function backToList() {
  view.value = 'list'
  selectedPostId.value = null
  detail.value = null
  router.replace({ query: {} })
  loadPosts()
}

function openWrite() {
  createError.value = ''
  view.value = 'write'
}

async function submitCreate(payload: PostCreatePayload) {
  isCreating.value = true
  createError.value = ''
  try {
    await createPost(payload)
    view.value = 'list'
    page.value = 1
    await loadPosts()
  } catch {
    createError.value = '게시글 등록에 실패했습니다. 잠시 후 다시 시도해주세요.'
  } finally {
    isCreating.value = false
  }
}

function requestEdit() {
  passwordModalMode.value = 'edit'
  passwordError.value = ''
}

function requestDelete() {
  passwordModalMode.value = 'delete'
  passwordError.value = ''
}

function closePasswordModal() {
  passwordModalMode.value = null
  passwordError.value = ''
}

async function handlePasswordSubmit(password: string) {
  if (!selectedPostId.value) return
  passwordSubmitting.value = true
  passwordError.value = ''
  try {
    await verifyPostPassword(selectedPostId.value, password)

    if (passwordModalMode.value === 'edit') {
      verifiedPassword.value = password
      passwordModalMode.value = null
      updateError.value = ''
      view.value = 'edit'
    } else if (passwordModalMode.value === 'delete') {
      await deletePost(selectedPostId.value, password)
      passwordModalMode.value = null
      page.value = 1
      backToList()
    }
  } catch (error) {
    const errDetail = getApiErrorDetail(error)
    passwordError.value =
      errDetail?.code === 'PASSWORD_MISMATCH'
        ? '비밀번호가 일치하지 않습니다.'
        : '처리 중 오류가 발생했습니다.'
  } finally {
    passwordSubmitting.value = false
  }
}

async function submitEdit(payload: {
  title: string
  content: string
  keepImageIds: number[]
  images: File[]
}) {
  if (!selectedPostId.value) return
  isUpdating.value = true
  updateError.value = ''
  try {
    detail.value = await updatePost(selectedPostId.value, {
      ...payload,
      password: verifiedPassword.value,
    })
    verifiedPassword.value = ''
    view.value = 'detail'
  } catch (error) {
    const errDetail = getApiErrorDetail(error)
    updateError.value =
      errDetail?.code === 'PASSWORD_MISMATCH'
        ? '비밀번호가 일치하지 않습니다. 다시 시도해주세요.'
        : '수정에 실패했습니다.'
  } finally {
    isUpdating.value = false
  }
}

function cancelEdit() {
  verifiedPassword.value = ''
  view.value = 'detail'
}

onMounted(() => {
  const postId = route.query.post
  if (postId && !Array.isArray(postId)) {
    openDetail(Number(postId))
  } else {
    loadPosts()
  }
})
</script>

<template>
  <div>
    <section v-if="view === 'list'" class="flex flex-col gap-4 p-4">
      <div class="flex items-center justify-between">
        <h2 class="flex items-center gap-1.5 text-lg font-semibold text-brand-700">
          <span>💬</span> 게시판
        </h2>
        <button
          type="button"
          class="rounded-full bg-gradient-to-b from-brand-400 to-brand-600 px-4 py-1.5 text-sm font-medium text-white shadow-md shadow-brand-900/20 transition-shadow hover:shadow-lg"
          @click="openWrite"
        >
          글쓰기
        </button>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="option in POST_CATEGORIES"
          :key="option.value"
          type="button"
          class="rounded-full border px-3 py-1 text-sm transition-all duration-200"
          :class="
            activeCategory === option.value
              ? 'border-transparent bg-gradient-to-b from-brand-400 to-brand-600 text-white shadow-md shadow-brand-900/20'
              : 'border-brand-200 text-brand-700/80 hover:border-brand-400 hover:bg-brand-50'
          "
          @click="selectCategory(option.value)"
        >
          {{ option.label }}
        </button>
      </div>

      <form class="flex flex-wrap gap-2" @submit.prevent="submitSearch">
        <select
          :value="searchScope"
          class="rounded-full border border-brand-200 px-3 py-2 text-sm text-brand-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
          @change="changeSearchScope(($event.target as HTMLSelectElement).value as typeof searchScope)"
        >
          <option value="all">전체</option>
          <option value="title">제목</option>
          <option value="content">내용</option>
        </select>
        <input
          v-model="keywordInput"
          type="text"
          placeholder="제목, 내용 검색"
          class="min-w-0 flex-1 rounded-full border border-brand-200 px-4 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
        />
        <button
          type="submit"
          class="rounded-full border border-brand-200 px-4 py-2 text-sm text-brand-700 hover:bg-brand-50"
        >
          검색
        </button>
      </form>

      <select
        :value="sortOption"
        class="w-fit rounded-full border border-brand-200 px-3 py-2 text-sm text-brand-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
        @change="changeSort(($event.target as HTMLSelectElement).value as typeof sortOption)"
      >
        <option value="latest">최신순</option>
        <option value="views">조회수순</option>
        <option value="likes">좋아요순</option>
        <option value="comments">댓글순</option>
      </select>

      <p v-if="errorMessage" class="text-sm text-red-500">{{ errorMessage }}</p>
      <PostList v-else :posts="posts" :is-loading="isLoading" @select="openDetail" />

      <Pagination :page="page" :total-pages="totalPages" @update:page="changePage" />
    </section>

    <PostDetailView
      v-else-if="view === 'detail'"
      :post="detail"
      :is-loading="detailLoading"
      :error-message="detailError"
      @back="backToList"
      @edit="requestEdit"
      @delete="requestDelete"
    />

    <PostWriteForm
      v-else-if="view === 'write'"
      :is-submitting="isCreating"
      :error-message="createError"
      @submit="submitCreate"
      @cancel="view = 'list'"
    />

    <PostEditForm
      v-else-if="view === 'edit' && detail"
      :post="detail"
      :is-submitting="isUpdating"
      :error-message="updateError"
      @submit="submitEdit"
      @cancel="cancelEdit"
    />

    <PasswordModal
      v-if="passwordModalMode"
      :title="passwordModalMode === 'edit' ? '수정하려면 비밀번호를 입력하세요' : '삭제하려면 비밀번호를 입력하세요'"
      :is-submitting="passwordSubmitting"
      :error-message="passwordError"
      @submit="handlePasswordSubmit"
      @close="closePasswordModal"
    />
  </div>
</template>

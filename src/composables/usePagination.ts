import { ref } from 'vue'
import type { PageMeta } from '@/types/location'

export function usePagination(initialSize = 10) {
  const page = ref(1)
  const size = ref(initialSize)
  const total = ref(0)
  const totalPages = ref(0)

  function setResult(meta: PageMeta) {
    page.value = meta.page
    size.value = meta.size
    total.value = meta.total
    totalPages.value = meta.total_pages
  }

  return { page, size, total, totalPages, setResult }
}

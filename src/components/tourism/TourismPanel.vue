<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getLocations } from '@/api/locations'
import type { LocationListItem } from '@/types/location'
import { TOURISM_CATEGORIES } from '@/constants/tourismCategory'
import { SEOUL_SIGUNGU } from '@/constants/sigungu'
import { usePagination } from '@/composables/usePagination'
import CategoryTabs from './CategoryTabs.vue'
import RegionFilter from './RegionFilter.vue'
import LocationGrid from './LocationGrid.vue'
import LocationDetailModal from './LocationDetailModal.vue'
import Pagination from '@/components/common/Pagination.vue'

const route = useRoute()
const categories = TOURISM_CATEGORIES
const regions = SEOUL_SIGUNGU

const locations = ref<LocationListItem[]>([])
const activeCategory = ref(categories[0].content_type_id)
const activeRegion = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const selectedContentId = ref<string | null>(null)

const { page, size, totalPages, setResult } = usePagination(12)

async function loadLocations() {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const response = await getLocations({
      content_type_id: activeCategory.value,
      sigungu: activeRegion.value || undefined,
      page: page.value,
      size: size.value,
    })
    locations.value = response.items
    setResult(response)
  } catch {
    errorMessage.value = '정보를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.'
  } finally {
    isLoading.value = false
  }
}

function selectCategory(contentTypeId: string) {
  activeCategory.value = contentTypeId
  page.value = 1
  loadLocations()
}

function selectRegion(code: string) {
  activeRegion.value = code
  page.value = 1
  loadLocations()
}

function changePage(target: number) {
  page.value = target
  loadLocations()
}

onMounted(() => {
  const locationId = route.query.location
  if (locationId && !Array.isArray(locationId)) {
    selectedContentId.value = locationId
  }
  loadLocations()
})
</script>

<template>
  <section class="flex flex-col gap-4 p-4">
    <h2 class="flex items-center gap-1.5 text-lg font-semibold text-brand-700">
      <span>📍</span> 우리 동네 관광 정보
    </h2>

    <CategoryTabs
      :model-value="activeCategory"
      :categories="categories"
      @update:model-value="selectCategory"
    />
    <RegionFilter
      :model-value="activeRegion"
      :regions="regions"
      @update:model-value="selectRegion"
    />

    <p v-if="errorMessage" class="text-sm text-red-500">{{ errorMessage }}</p>
    <LocationGrid
      v-else
      :locations="locations"
      :is-loading="isLoading"
      @select="selectedContentId = $event"
    />

    <Pagination :page="page" :total-pages="totalPages" @update:page="changePage" />

    <LocationDetailModal :content-id="selectedContentId" @close="selectedContentId = null" />
  </section>
</template>

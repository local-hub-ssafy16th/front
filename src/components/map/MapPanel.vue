<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getLocations } from '@/api/locations'
import type { LocationListItem } from '@/types/location'
import { TOURISM_CATEGORIES } from '@/constants/tourismCategory'
import LocationDetailModal from '@/components/tourism/LocationDetailModal.vue'
import CategoryTabs from '@/components/tourism/CategoryTabs.vue'

declare global {
  interface Window {
    kakao: any
  }
}

const SEOUL_CENTER = { lat: 37.5665, lng: 126.978 }
const KAKAO_APP_KEY = import.meta.env.VITE_KAKAO_JS_KEY as string | undefined
const PAGE_SIZE = 100

const categories = TOURISM_CATEGORIES
const activeCategory = ref(categories[0].content_type_id)

const mapContainer = ref<HTMLDivElement | null>(null)
const isLoading = ref(true)
const isMarkersLoading = ref(false)
const errorMessage = ref('')
const markerErrorMessage = ref('')
const selectedContentId = ref<string | null>(null)

let map: any = null
let clusterer: any = null

function createInfoWindowContent(location: LocationListItem) {
  const wrapper = document.createElement('div')
  wrapper.style.cssText = 'padding:6px 10px;font-size:12px;white-space:nowrap;'

  const link = document.createElement('a')
  link.href = 'javascript:void(0)'
  link.textContent = `${location.title} 상세보기`
  link.style.cssText = 'color:#c2410c;text-decoration:underline;cursor:pointer;'
  link.addEventListener('click', () => {
    selectedContentId.value = location.content_id
  })

  wrapper.appendChild(link)
  return wrapper
}

function loadKakaoSdk(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.kakao?.maps) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_APP_KEY}&autoload=false&libraries=clusterer`
    script.onload = () => window.kakao.maps.load(() => resolve())
    script.onerror = () => reject(new Error('KAKAO_SDK_LOAD_FAILED'))
    document.head.appendChild(script)
  })
}

async function fetchAllLocations(contentTypeId: string): Promise<LocationListItem[]> {
  const first = await getLocations({ content_type_id: contentTypeId, page: 1, size: PAGE_SIZE })
  const totalPages = first.total_pages

  if (totalPages <= 1) return first.items

  const remainingPages = Array.from({ length: totalPages - 1 }, (_, index) => index + 2)
  const rest = await Promise.all(
    remainingPages.map((page) =>
      getLocations({ content_type_id: contentTypeId, page, size: PAGE_SIZE }),
    ),
  )

  return [first.items, ...rest.map((response) => response.items)].flat()
}

async function renderMarkers() {
  if (!map) return

  clusterer?.clear()
  markerErrorMessage.value = ''
  isMarkersLoading.value = true

  try {
    const locations = await fetchAllLocations(activeCategory.value)
    const markers: any[] = []

    locations.forEach((location) => {
      if (location.mapx == null || location.mapy == null) return

      const position = new window.kakao.maps.LatLng(location.mapy, location.mapx)
      const marker = new window.kakao.maps.Marker({ position })

      window.kakao.maps.event.addListener(marker, 'click', () => {
        const infoWindow = new window.kakao.maps.InfoWindow({
          content: createInfoWindowContent(location),
        })
        infoWindow.open(map, marker)
      })

      markers.push(marker)
    })

    if (!clusterer) {
      clusterer = new window.kakao.maps.MarkerClusterer({
        map,
        markers: [],
        averageCenter: true,
        minLevel: 6,
        gridSize: 80,
      })
    }
    clusterer.addMarkers(markers)
  } catch {
    markerErrorMessage.value = '장소 정보를 불러오지 못했습니다.'
  } finally {
    isMarkersLoading.value = false
  }
}

function selectCategory(contentTypeId: string) {
  activeCategory.value = contentTypeId
  renderMarkers()
}

onMounted(async () => {
  if (!KAKAO_APP_KEY) {
    errorMessage.value = 'VITE_KAKAO_JS_KEY가 설정되지 않았습니다. .env에 카카오 JS 키를 추가해주세요.'
    isLoading.value = false
    return
  }

  try {
    await loadKakaoSdk()
  } catch {
    errorMessage.value = '지도를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.'
    isLoading.value = false
    return
  }

  isLoading.value = false

  if (!mapContainer.value) return
  map = new window.kakao.maps.Map(mapContainer.value, {
    center: new window.kakao.maps.LatLng(SEOUL_CENTER.lat, SEOUL_CENTER.lng),
    level: 6,
  })

  renderMarkers()
})
</script>

<template>
  <section class="flex h-full flex-col gap-3 p-4">
    <h2 class="flex items-center gap-1.5 text-lg font-semibold text-brand-700">
      <span>🗺️</span> 지도
    </h2>

    <CategoryTabs
      :model-value="activeCategory"
      :categories="categories"
      @update:model-value="selectCategory"
    />

    <p v-if="errorMessage" class="text-sm text-red-500">{{ errorMessage }}</p>
    <template v-else>
      <p v-if="markerErrorMessage" class="text-xs text-red-500">{{ markerErrorMessage }}</p>
      <div class="relative flex-1 overflow-hidden rounded-2xl border border-brand-100">
        <div
          v-if="isLoading || isMarkersLoading"
          class="absolute inset-0 z-10 flex items-center justify-center bg-white/70 text-sm text-gray-400"
        >
          {{ isLoading ? '지도를 불러오는 중...' : '장소 정보를 불러오는 중...' }}
        </div>
        <div ref="mapContainer" class="h-full min-h-[400px] w-full"></div>
      </div>
    </template>

    <LocationDetailModal :content-id="selectedContentId" @close="selectedContentId = null" />
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getLocations } from '@/api/locations'

declare global {
  interface Window {
    kakao: any
  }
}

const SEOUL_CENTER = { lat: 37.5665, lng: 126.978 }
const KAKAO_APP_KEY = import.meta.env.VITE_KAKAO_JS_KEY as string | undefined

const mapContainer = ref<HTMLDivElement | null>(null)
const isLoading = ref(true)
const errorMessage = ref('')

function loadKakaoSdk(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.kakao?.maps) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_APP_KEY}&autoload=false`
    script.onload = () => window.kakao.maps.load(() => resolve())
    script.onerror = () => reject(new Error('KAKAO_SDK_LOAD_FAILED'))
    document.head.appendChild(script)
  })
}

async function renderMap() {
  if (!mapContainer.value) return

  const map = new window.kakao.maps.Map(mapContainer.value, {
    center: new window.kakao.maps.LatLng(SEOUL_CENTER.lat, SEOUL_CENTER.lng),
    level: 8,
  })

  const response = await getLocations({ size: 100 })
  const bounds = new window.kakao.maps.LatLngBounds()

  response.items.forEach((location) => {
    if (location.mapx == null || location.mapy == null) return

    const position = new window.kakao.maps.LatLng(location.mapy, location.mapx)
    const marker = new window.kakao.maps.Marker({ position, map })
    bounds.extend(position)

    const infoWindow = new window.kakao.maps.InfoWindow({
      content: `<div style="padding:6px 10px;font-size:12px;white-space:nowrap;">${location.title}</div>`,
    })
    window.kakao.maps.event.addListener(marker, 'click', () => {
      infoWindow.open(map, marker)
    })
  })

  if (response.items.length > 0) {
    map.setBounds(bounds)
  }
}

onMounted(async () => {
  if (!KAKAO_APP_KEY) {
    errorMessage.value = 'VITE_KAKAO_JS_KEY가 설정되지 않았습니다. .env에 카카오 JS 키를 추가해주세요.'
    isLoading.value = false
    return
  }
  try {
    await loadKakaoSdk()
    await renderMap()
  } catch {
    errorMessage.value = '지도를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.'
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <section class="flex h-full flex-col p-4">
    <h2 class="mb-4 flex items-center gap-1.5 text-lg font-semibold text-brand-700">
      <span>🗺️</span> 지도
    </h2>

    <p v-if="errorMessage" class="text-sm text-red-500">{{ errorMessage }}</p>
    <div
      v-show="!errorMessage"
      class="relative flex-1 overflow-hidden rounded-2xl border border-brand-100"
    >
      <div
        v-if="isLoading"
        class="absolute inset-0 flex items-center justify-center bg-white/70 text-sm text-gray-400"
      >
        지도를 불러오는 중...
      </div>
      <div ref="mapContainer" class="h-full min-h-[400px] w-full"></div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import TabNav from '@/components/layout/TabNav.vue'
import TourismPanel from '@/components/tourism/TourismPanel.vue'
import MapPanel from '@/components/map/MapPanel.vue'
import ChatbotPanel from '@/components/chatbot/ChatbotPanel.vue'
import BoardPanel from '@/components/board/BoardPanel.vue'

const tabs = [
  { key: 'tourism', label: '관광 정보' },
  { key: 'map', label: '지도' },
  { key: 'chatbot', label: '챗봇' },
  { key: 'board', label: '게시판' },
]

const route = useRoute()
const activeTab = ref(
  route.query.post ? 'board' : route.query.location ? 'tourism' : tabs[0].key,
)
</script>

<template>
  <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-brand-50">
    <div
      class="floating-blob absolute -top-32 -left-24 h-96 w-96 rounded-full bg-brand-300/40 blur-3xl"
      style="animation-delay: 0s"
    ></div>
    <div
      class="floating-blob absolute top-1/3 -right-32 h-[28rem] w-[28rem] rounded-full bg-sunny-300/35 blur-3xl"
      style="animation-delay: -3s"
    ></div>
    <div
      class="floating-blob absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-brand-400/30 blur-3xl"
      style="animation-delay: -6s"
    ></div>

    <div
      class="absolute inset-0 opacity-40 [background-image:radial-gradient(circle,var(--color-brand-300)_1px,transparent_1px)] [background-size:26px_26px]"
    ></div>

    <p
      class="absolute inset-0 hidden items-center justify-center text-[13rem] leading-none font-extrabold whitespace-nowrap text-brand-900/[0.04] select-none lg:flex"
    >
      동네방네
    </p>

    <span class="absolute top-[14%] left-[8%] hidden rotate-[-12deg] text-4xl opacity-25 sm:block">
      📣
    </span>
    <span class="absolute top-[22%] right-[10%] hidden rotate-[10deg] text-5xl opacity-20 sm:block">
      🏘️
    </span>
    <span
      class="absolute bottom-[20%] left-[12%] hidden rotate-[8deg] text-4xl opacity-25 sm:block"
    >
      💬
    </span>
    <span
      class="absolute right-[14%] bottom-[14%] hidden rotate-[-6deg] text-5xl opacity-20 sm:block"
    >
      🗺️
    </span>
  </div>

  <div
    class="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col overflow-hidden bg-white sm:my-6 sm:min-h-0 sm:rounded-3xl sm:border sm:border-brand-100 sm:shadow-xl sm:shadow-brand-900/10 lg:my-10 lg:max-w-5xl xl:max-w-6xl 2xl:max-w-[1600px]"
  >
    <header
      class="relative overflow-hidden bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
    >
      <div
        class="pointer-events-none absolute -top-10 right-0 h-40 w-40 rounded-full bg-sunny-300/30 blur-2xl sm:h-56 sm:w-56"
      ></div>
      <div
        class="pointer-events-none absolute -bottom-12 left-8 h-32 w-32 rounded-full bg-white/10 blur-2xl"
      ></div>

      <div class="relative flex items-center gap-2.5">
        <span class="text-2xl drop-shadow-sm sm:text-3xl">📣</span>
        <h1
          class="flex items-center gap-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-3xl"
        >
          <span
            class="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/30 backdrop-blur-sm sm:text-sm"
          >
            서울
          </span>
          동네방네
        </h1>
      </div>
      <p class="relative mt-1.5 text-xs font-medium text-white/80 sm:text-sm">
        우리 동네 정보를 소문내다
      </p>
    </header>

    <div class="px-4 pt-4 sm:px-6 lg:px-8">
      <TabNav v-model="activeTab" :tabs="tabs" />
    </div>

    <main class="flex-1 sm:px-2 lg:px-4">
      <TourismPanel v-if="activeTab === 'tourism'" />
      <MapPanel v-else-if="activeTab === 'map'" />
      <ChatbotPanel v-else-if="activeTab === 'chatbot'" />
      <BoardPanel v-else-if="activeTab === 'board'" />
    </main>
  </div>
</template>

<style scoped>
.floating-blob {
  animation: floating-blob-move 14s ease-in-out infinite alternate;
}

@keyframes floating-blob-move {
  0% {
    transform: translate(0, 0) scale(1);
  }
  100% {
    transform: translate(3%, 4%) scale(1.08);
  }
}
</style>

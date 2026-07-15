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
  <div
    class="mx-auto flex min-h-screen w-full max-w-3xl flex-col bg-white sm:my-6 sm:min-h-0 sm:rounded-3xl sm:border sm:border-brand-100 sm:shadow-lg lg:my-10 lg:max-w-5xl xl:max-w-6xl 2xl:max-w-[1600px]"
  >
    <header class="flex items-center gap-2 p-4 sm:p-6 lg:p-8">
      <span class="text-2xl sm:text-3xl">📣</span>
      <h1 class="flex items-center gap-2 text-xl font-bold text-brand-700 sm:text-2xl lg:text-3xl">
        <span class="rounded-full bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white sm:text-sm">
          서울
        </span>
        동네방네
      </h1>
    </header>

    <div class="px-4 sm:px-6 lg:px-8">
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

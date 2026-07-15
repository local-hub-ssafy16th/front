<script setup lang="ts">
import { ref } from 'vue'
import TabNav from '@/components/layout/TabNav.vue'
import TourismPanel from '@/components/tourism/TourismPanel.vue'
import ChatbotPanel from '@/components/chatbot/ChatbotPanel.vue'
import BoardPanel from '@/components/board/BoardPanel.vue'

const tabs = [
  { key: 'tourism', label: '관광 정보' },
  { key: 'chatbot', label: '챗봇' },
  { key: 'board', label: '게시판' },
]

const activeTab = ref(tabs[0].key)
</script>

<template>
  <div
    class="mx-auto flex min-h-screen w-full max-w-3xl flex-col lg:max-w-5xl xl:max-w-6xl 2xl:max-w-[1600px]"
  >
    <header class="p-4 sm:p-6 lg:p-8">
      <h1 class="text-xl font-bold sm:text-2xl lg:text-3xl">동네방네</h1>
    </header>

    <TabNav v-model="activeTab" :tabs="tabs" />

    <main class="flex-1 sm:px-2 lg:px-4">
      <TourismPanel v-if="activeTab === 'tourism'" />
      <ChatbotPanel v-else-if="activeTab === 'chatbot'" />
      <BoardPanel v-else-if="activeTab === 'board'" />
    </main>
  </div>
</template>

<script setup lang="ts">
import { Bars3Icon, ArrowRightOnRectangleIcon, UserCircleIcon } from '@heroicons/vue/24/outline'
import { useAuthStore } from '@/stores/authStore'
import { computed } from 'vue'

const authStore = useAuthStore()

const emit = defineEmits<{
  toggleSidebar: []
}>()

const displayName = computed(() => {
  if (!authStore.user) return ''
  return authStore.user.displayName || authStore.user.email || ''
})

async function logout() {
  await authStore.logout()
}
</script>

<template>
  <nav class="fixed top-0 left-0 right-0 z-30 h-16 bg-white border-b border-gray-200 shadow-sm flex items-center px-4">
    <!-- Left -->
    <div class="flex items-center gap-3">
      <button
        type="button"
        class="lg:hidden text-gray-500 hover:text-gray-700 transition-colors"
        @click="emit('toggleSidebar')"
      >
        <Bars3Icon class="h-6 w-6" />
      </button>
      <span class="text-lg font-bold text-indigo-600 select-none">FCM Web App</span>
    </div>

    <!-- Right -->
    <div class="ml-auto flex items-center gap-4">
      <div class="hidden sm:flex items-center gap-2 text-sm text-gray-600">
        <UserCircleIcon class="h-5 w-5" />
        <span>{{ displayName }}</span>
      </div>
      <button
        type="button"
        class="text-gray-500 hover:text-red-600 transition-colors"
        title="Logout"
        @click="logout"
      >
        <ArrowRightOnRectangleIcon class="h-5 w-5" />
      </button>
    </div>
  </nav>
</template>

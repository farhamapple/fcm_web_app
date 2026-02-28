<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import {
  HomeIcon,
  FolderIcon,
  UsersIcon,
  PaperAirplaneIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline'

interface Props {
  isOpen: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const route = useRoute()
const router = useRouter()

const navItems = [
  { label: 'Dashboard', icon: HomeIcon, to: '/dashboard' },
  { label: 'Projects', icon: FolderIcon, to: '/projects' },
  { label: 'Pengguna', icon: UsersIcon, to: '/pengguna' },
  { label: 'Transaksi', icon: PaperAirplaneIcon, to: '/transaksi' },
]

function isActive(path: string): boolean {
  return route.path === path
}

function navigate(to: string) {
  router.push(to)
  emit('close')
}
</script>

<template>
  <!-- Overlay (mobile) -->
  <div
    v-if="isOpen"
    class="fixed inset-0 z-20 bg-black/30 lg:hidden"
    @click="emit('close')"
  />

  <!-- Sidebar -->
  <aside
    class="fixed top-0 left-0 z-25 h-full w-64 bg-white border-r border-gray-200 pt-16 transition-transform duration-200 ease-in-out"
    :class="isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
  >
    <!-- Close button (mobile) -->
    <button
      type="button"
      class="absolute top-5 right-4 text-gray-400 hover:text-gray-600 lg:hidden"
      @click="emit('close')"
    >
      <XMarkIcon class="h-5 w-5" />
    </button>

    <nav class="mt-4 px-2 space-y-1">
      <button
        v-for="item in navItems"
        :key="item.to"
        type="button"
        class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
        :class="isActive(item.to)
          ? 'bg-indigo-50 text-indigo-600 border-r-2 border-indigo-600'
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'"
        @click="navigate(item.to)"
      >
        <component :is="item.icon" class="h-5 w-5 flex-shrink-0" />
        {{ item.label }}
      </button>
    </nav>
  </aside>
</template>

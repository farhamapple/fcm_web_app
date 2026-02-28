<script setup lang="ts">
import { ref } from 'vue'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'

const sidebarOpen = ref(false)

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <AppNavbar @toggle-sidebar="toggleSidebar" />
    <AppSidebar :is-open="sidebarOpen" @close="sidebarOpen = false" />

    <main class="lg:ml-64 pt-16">
      <slot />
    </main>
  </div>
</template>

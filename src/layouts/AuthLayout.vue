<script setup lang="ts">
import { useSlots } from 'vue'

const slots = useSlots()
void slots
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-indigo-600">FCM Web App</h1>
        <p class="mt-2 text-gray-500">Firebase Cloud Messaging Manager</p>
      </div>
      <div class="bg-white shadow-lg rounded-xl p-8">
        <slot />
      </div>
    </div>
  </div>
</template>

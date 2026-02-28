<script setup lang="ts">
interface Props {
  type?: 'text' | 'card' | 'table-row'
  count?: number
}

withDefaults(defineProps<Props>(), {
  type: 'text',
  count: 3,
})
</script>

<template>
  <!-- Text skeleton -->
  <div v-if="type === 'text'" class="space-y-3">
    <div
      v-for="i in count"
      :key="i"
      class="animate-pulse bg-gray-200 rounded h-4"
      :class="i === count ? 'w-2/3' : 'w-full'"
    />
  </div>

  <!-- Card skeleton -->
  <div v-else-if="type === 'card'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <div
      v-for="i in count"
      :key="i"
      class="animate-pulse bg-white rounded-xl border border-gray-200 p-5"
    >
      <div class="flex items-center gap-4">
        <div class="h-12 w-12 bg-gray-200 rounded-lg" />
        <div class="flex-1 space-y-2">
          <div class="h-3 bg-gray-200 rounded w-20" />
          <div class="h-6 bg-gray-200 rounded w-12" />
        </div>
      </div>
    </div>
  </div>

  <!-- Table row skeleton -->
  <div v-else-if="type === 'table-row'" class="space-y-2">
    <div
      v-for="i in count"
      :key="i"
      class="animate-pulse flex items-center gap-4 px-4 py-3"
    >
      <div class="h-4 bg-gray-200 rounded w-16" />
      <div class="h-4 bg-gray-200 rounded w-24" />
      <div class="h-4 bg-gray-200 rounded w-32" />
      <div class="h-4 bg-gray-200 rounded w-20" />
      <div class="h-4 bg-gray-200 rounded w-16 ml-auto" />
    </div>
  </div>
</template>

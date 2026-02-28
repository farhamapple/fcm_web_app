<script setup lang="ts">
interface Props {
  title?: string
  padding?: boolean
}

withDefaults(defineProps<Props>(), {
  title: '',
  padding: true,
})
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-200">
    <!-- Header -->
    <div
      v-if="title || $slots.header"
      class="px-6 py-4 border-b border-gray-200"
    >
      <slot name="header">
        <h3 class="text-lg font-semibold text-gray-800">{{ title }}</h3>
      </slot>
    </div>
    <!-- Body -->
    <div :class="padding ? 'p-6' : ''">
      <slot />
    </div>
    <!-- Footer -->
    <div
      v-if="$slots.footer"
      class="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl"
    >
      <slot name="footer" />
    </div>
  </div>
</template>

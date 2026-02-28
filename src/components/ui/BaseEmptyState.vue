<script setup lang="ts">
import { type Component } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'

interface Props {
  icon: Component
  title: string
  description: string
  actionLabel?: string
}

defineProps<Props>()

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="text-center py-12">
    <component :is="icon" class="mx-auto h-16 w-16 text-gray-300" />
    <h3 class="mt-4 text-lg font-medium text-gray-900">{{ title }}</h3>
    <p class="mt-2 text-sm text-gray-500">{{ description }}</p>
    <div v-if="actionLabel" class="mt-6">
      <BaseButton variant="primary" @click="emit('action')">
        {{ actionLabel }}
      </BaseButton>
    </div>
  </div>
</template>

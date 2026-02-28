<script setup lang="ts">
import { type Component } from 'vue'

interface Props {
  title: string
  value: number | string
  icon: Component
  color?: 'indigo' | 'green' | 'red' | 'blue'
}

const props = withDefaults(defineProps<Props>(), {
  color: 'indigo',
})

const colorClasses = {
  indigo: { bg: 'bg-indigo-100', text: 'text-indigo-600' },
  green: { bg: 'bg-green-100', text: 'text-green-600' },
  red: { bg: 'bg-red-100', text: 'text-red-600' },
  blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
} as const

const classes = colorClasses[props.color]
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center gap-4">
    <div class="flex-shrink-0 rounded-lg p-3" :class="classes.bg">
      <component :is="icon" class="h-6 w-6" :class="classes.text" />
    </div>
    <div>
      <p class="text-sm text-gray-500">{{ title }}</p>
      <p class="text-2xl font-bold text-gray-900">{{ value }}</p>
    </div>
  </div>
</template>

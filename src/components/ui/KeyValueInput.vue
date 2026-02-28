<script setup lang="ts">
import { PlusIcon, TrashIcon } from '@heroicons/vue/24/outline'

interface KeyValuePair {
  key: string
  value: string
}

interface Props {
  modelValue: KeyValuePair[]
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: 'Custom Data',
})

const emit = defineEmits<{
  'update:modelValue': [value: KeyValuePair[]]
}>()

function addPair() {
  emit('update:modelValue', [...props.modelValue, { key: '', value: '' }])
}

function removePair(index: number) {
  const list = [...props.modelValue]
  list.splice(index, 1)
  emit('update:modelValue', list)
}

function updateKey(index: number, val: string) {
  const list = [...props.modelValue]
  const current = list[index]
  if (!current) return
  list[index] = { key: val, value: current.value }
  emit('update:modelValue', list)
}

function updateValue(index: number, val: string) {
  const list = [...props.modelValue]
  const current = list[index]
  if (!current) return
  list[index] = { key: current.key, value: val }
  emit('update:modelValue', list)
}
</script>

<template>
  <div class="mb-4">
    <label class="block text-sm font-medium text-gray-700 mb-2">{{ label }}</label>
    <div v-if="modelValue.length === 0" class="text-sm text-gray-400 mb-2">
      Tidak ada custom data
    </div>
    <div
      v-for="(pair, index) in modelValue"
      :key="index"
      class="flex items-center gap-2 mb-2"
    >
      <input
        :value="pair.key"
        type="text"
        placeholder="Key"
        class="block w-1/2 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        @input="updateKey(index, ($event.target as HTMLInputElement).value)"
      />
      <input
        :value="pair.value"
        type="text"
        placeholder="Value"
        class="block w-1/2 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        @input="updateValue(index, ($event.target as HTMLInputElement).value)"
      />
      <button
        type="button"
        class="text-red-500 hover:text-red-700 transition-colors flex-shrink-0"
        @click="removePair(index)"
      >
        <TrashIcon class="h-4 w-4" />
      </button>
    </div>
    <button
      type="button"
      class="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-800 transition-colors mt-1"
      @click="addPair"
    >
      <PlusIcon class="h-4 w-4 mr-1" />
      Tambah Data
    </button>
  </div>
</template>

<script setup lang="ts">
import { TableCellsIcon } from '@heroicons/vue/24/outline'

export interface TableColumn {
  key: string
  label: string
  width?: string
}

interface Props {
  columns: TableColumn[]
  data: Record<string, unknown>[]
  loading?: boolean
  emptyMessage?: string
}

withDefaults(defineProps<Props>(), {
  loading: false,
  emptyMessage: 'Tidak ada data',
})
</script>

<template>
  <div class="overflow-x-auto">
    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            scope="col"
            class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            :style="col.width ? { width: col.width } : {}"
          >
            {{ col.label }}
          </th>
          <th
            v-if="$slots.actions"
            scope="col"
            class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
            style="width: 120px;"
          >
            Aksi
          </th>
        </tr>
      </thead>
      <tbody class="bg-white divide-y divide-gray-200">
        <!-- Loading -->
        <tr v-if="loading">
          <td
            :colspan="columns.length + ($slots.actions ? 1 : 0)"
            class="px-6 py-12 text-center"
          >
            <div class="flex items-center justify-center">
              <svg
                class="animate-spin h-6 w-6 text-indigo-600 mr-2"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span class="text-gray-500">Memuat data...</span>
            </div>
          </td>
        </tr>
        <!-- Empty -->
        <tr v-else-if="data.length === 0">
          <td
            :colspan="columns.length + ($slots.actions ? 1 : 0)"
            class="px-6 py-12 text-center"
          >
            <TableCellsIcon class="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p class="text-gray-500">{{ emptyMessage }}</p>
          </td>
        </tr>
        <!-- Data rows -->
        <tr
          v-else
          v-for="(row, index) in data"
          :key="(row.id as string) || index"
          class="hover:bg-gray-50 transition-colors"
          :class="index % 2 === 1 ? 'bg-gray-50/50' : ''"
        >
          <td
            v-for="col in columns"
            :key="col.key"
            class="px-6 py-4 whitespace-nowrap text-sm text-gray-700"
          >
            <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]" :index="index">
              {{ row[col.key] }}
            </slot>
          </td>
          <td
            v-if="$slots.actions"
            class="px-6 py-4 whitespace-nowrap text-right text-sm"
          >
            <slot name="actions" :row="row" :index="index" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

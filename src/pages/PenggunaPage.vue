<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ClipboardDocumentIcon,
} from '@heroicons/vue/24/outline'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseTable from '@/components/ui/BaseTable.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseConfirmDialog from '@/components/ui/BaseConfirmDialog.vue'
import PenggunaFormModal from '@/components/pengguna/PenggunaFormModal.vue'
import { usePenggunaStore } from '@/stores/penggunaStore'
import { useProjectStore } from '@/stores/projectStore'
import { truncateString, copyToClipboard } from '@/utils/helpers'
import { useToast } from 'vue-toastification'
import type { FcmUser } from '@/types/pengguna'

const toast = useToast()
const penggunaStore = usePenggunaStore()
const projectStore = useProjectStore()

const showFormModal = ref(false)
const showDeleteDialog = ref(false)
const selectedPengguna = ref<FcmUser | null>(null)
const deletingId = ref<string | null>(null)
const deleteLoading = ref(false)
const filterProjectId = ref('')
const searchQuery = ref('')

const columns = [
  { key: 'no', label: 'No', width: '60px' },
  { key: 'userName', label: 'Nama' },
  { key: 'projectName', label: 'Project' },
  { key: 'fcmToken', label: 'Token FCM' },
  { key: 'deviceInfo', label: 'Device' },
  { key: 'status', label: 'Status', width: '100px' },
]

const filteredPengguna = computed(() => {
  let list = penggunaStore.allPengguna
  if (filterProjectId.value) {
    list = list.filter((p) => p.projectId === filterProjectId.value)
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter((p) => p.userName.toLowerCase().includes(q))
  }
  return list
})

const tableData = computed(() =>
  filteredPengguna.value.map((p, i) => ({
    id: p.id,
    no: i + 1,
    userName: p.userName,
    projectName: p.projectName,
    fcmToken: p.fcmToken,
    deviceInfo: p.deviceInfo || '-',
    status: p.isActive,
    _raw: p,
  }))
)

onMounted(async () => {
  await Promise.all([
    penggunaStore.fetchPengguna(),
    projectStore.fetchProjects(),
  ])
})

function openCreateModal() {
  selectedPengguna.value = null
  showFormModal.value = true
}

function openEditModal(row: Record<string, unknown>) {
  selectedPengguna.value = row._raw as FcmUser
  showFormModal.value = true
}

function openDeleteDialog(row: Record<string, unknown>) {
  deletingId.value = row.id as string
  showDeleteDialog.value = true
}

async function handleDelete() {
  if (!deletingId.value) return
  deleteLoading.value = true
  try {
    await penggunaStore.deletePengguna(deletingId.value)
  } finally {
    deleteLoading.value = false
    showDeleteDialog.value = false
    deletingId.value = null
  }
}

async function toggleStatus(row: Record<string, unknown>) {
  await penggunaStore.togglePenggunaStatus(row.id as string)
}

async function copyToken(token: string) {
  const success = await copyToClipboard(token)
  if (success) {
    toast.success('Token berhasil disalin')
  } else {
    toast.error('Gagal menyalin token')
  }
}

const filterOptions = computed(() => [
  { label: 'Semua Project', value: '' },
  ...projectStore.projectOptions,
])
</script>

<template>
  <DefaultLayout>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Pengguna FCM</h1>
        <p class="mt-1 text-sm text-gray-500">Kelola data pengguna dan token FCM</p>
      </div>
      <BaseButton variant="primary" @click="openCreateModal">
        <PlusIcon class="h-4 w-4 mr-1.5" />
        Tambah Pengguna
      </BaseButton>
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-3 mb-4">
      <div class="w-full sm:w-64">
        <select
          v-model="filterProjectId"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        >
          <option
            v-for="opt in filterOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
      </div>
      <div class="w-full sm:w-64">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari nama pengguna..."
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        />
      </div>
    </div>

    <BaseCard :padding="false">
      <BaseTable
        :columns="columns"
        :data="tableData"
        :loading="penggunaStore.isLoading"
        empty-message="Belum ada pengguna FCM. Tambahkan pengguna pertama Anda."
      >
        <template #cell-fcmToken="{ row }">
          <div class="flex items-center gap-1">
            <span class="font-mono text-xs">{{ truncateString(row.fcmToken as string, 20) }}</span>
            <button
              type="button"
              class="text-gray-400 hover:text-indigo-600 transition-colors"
              title="Salin Token"
              @click="copyToken(row.fcmToken as string)"
            >
              <ClipboardDocumentIcon class="h-4 w-4" />
            </button>
          </div>
        </template>

        <template #cell-status="{ row }">
          <button
            type="button"
            class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors cursor-pointer"
            :class="row.status ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
            @click="toggleStatus(row)"
          >
            {{ row.status ? 'Aktif' : 'Nonaktif' }}
          </button>
        </template>

        <template #actions="{ row }">
          <div class="flex items-center justify-end gap-2">
            <button
              type="button"
              class="text-indigo-600 hover:text-indigo-800 transition-colors"
              title="Edit"
              @click="openEditModal(row)"
            >
              <PencilSquareIcon class="h-4 w-4" />
            </button>
            <button
              type="button"
              class="text-red-500 hover:text-red-700 transition-colors"
              title="Hapus"
              @click="openDeleteDialog(row)"
            >
              <TrashIcon class="h-4 w-4" />
            </button>
          </div>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Form Modal -->
    <PenggunaFormModal
      :is-open="showFormModal"
      :pengguna="selectedPengguna"
      @close="showFormModal = false"
      @saved="() => {}"
    />

    <!-- Delete Confirm -->
    <BaseConfirmDialog
      :is-open="showDeleteDialog"
      title="Hapus Pengguna"
      message="Apakah Anda yakin ingin menghapus pengguna ini? Tindakan ini tidak dapat dibatalkan."
      confirm-text="Ya, Hapus"
      variant="danger"
      :loading="deleteLoading"
      @confirm="handleDelete"
      @cancel="showDeleteDialog = false"
    />
  </div>
  </DefaultLayout>
</template>

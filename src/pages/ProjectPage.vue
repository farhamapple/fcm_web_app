<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { PlusIcon, PencilSquareIcon, TrashIcon } from '@heroicons/vue/24/outline'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseTable from '@/components/ui/BaseTable.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseConfirmDialog from '@/components/ui/BaseConfirmDialog.vue'
import ProjectFormModal from '@/components/project/ProjectFormModal.vue'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import { useProjectStore } from '@/stores/projectStore'
import type { FirebaseProject } from '@/types/project'

const projectStore = useProjectStore()

const showFormModal = ref(false)
const showDeleteDialog = ref(false)
const selectedProject = ref<FirebaseProject | null>(null)
const deletingId = ref<string | null>(null)
const deleteLoading = ref(false)

const columns = [
  { key: 'no', label: 'No', width: '60px' },
  { key: 'projectName', label: 'Nama Project' },
  { key: 'projectId', label: 'Project ID' },
  { key: 'description', label: 'Deskripsi' },
  { key: 'status', label: 'Status', width: '100px' },
]

const tableData = ref<Record<string, unknown>[]>([])

function refreshTableData() {
  tableData.value = projectStore.projectList.map((p, i) => ({
    id: p.id,
    no: i + 1,
    projectName: p.projectName,
    projectId: p.firebaseConfig.projectId,
    description: p.description || '-',
    status: p.isActive,
    _raw: p,
  }))
}

onMounted(async () => {
  await projectStore.fetchProjects()
  refreshTableData()
})

function openCreateModal() {
  selectedProject.value = null
  showFormModal.value = true
}

function openEditModal(row: Record<string, unknown>) {
  selectedProject.value = row._raw as FirebaseProject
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
    await projectStore.deleteProject(deletingId.value)
    refreshTableData()
  } finally {
    deleteLoading.value = false
    showDeleteDialog.value = false
    deletingId.value = null
  }
}

async function toggleStatus(row: Record<string, unknown>) {
  await projectStore.toggleProjectStatus(row.id as string)
  refreshTableData()
}

function onSaved() {
  refreshTableData()
}
</script>

<template>
  <DefaultLayout>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Master Project Firebase</h1>
        <p class="mt-1 text-sm text-gray-500">Kelola konfigurasi project Firebase Anda</p>
      </div>
      <BaseButton variant="primary" @click="openCreateModal">
        <PlusIcon class="h-4 w-4 mr-1.5" />
        Tambah Project
      </BaseButton>
    </div>

    <BaseCard :padding="false">
      <BaseTable
        :columns="columns"
        :data="tableData"
        :loading="projectStore.isLoading"
        empty-message="Belum ada project. Klik 'Tambah Project' untuk memulai."
      >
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
    <ProjectFormModal
      :is-open="showFormModal"
      :project="selectedProject"
      @close="showFormModal = false"
      @saved="onSaved"
    />

    <!-- Delete Confirm -->
    <BaseConfirmDialog
      :is-open="showDeleteDialog"
      title="Hapus Project"
      message="Apakah Anda yakin ingin menghapus project ini? Tindakan ini tidak dapat dibatalkan."
      confirm-text="Ya, Hapus"
      variant="danger"
      :loading="deleteLoading"
      @confirm="handleDelete"
      @cancel="showDeleteDialog = false"
    />
  </div>
  </DefaultLayout>
</template>

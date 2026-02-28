<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  FolderIcon,
  UsersIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/vue/24/outline'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import StatCard from '@/components/ui/StatCard.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseTable from '@/components/ui/BaseTable.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseSkeleton from '@/components/ui/BaseSkeleton.vue'
import { useAuthStore } from '@/stores/authStore'
import { useProjectStore } from '@/stores/projectStore'
import { usePenggunaStore } from '@/stores/penggunaStore'
import { useTransaksiStore } from '@/stores/transaksiStore'
import { formatTimestamp } from '@/utils/helpers'

const router = useRouter()
const authStore = useAuthStore()
const projectStore = useProjectStore()
const penggunaStore = usePenggunaStore()
const transaksiStore = useTransaksiStore()

const greeting = computed(() => {
  const name = authStore.user?.displayName || authStore.user?.email || 'User'
  return `Selamat datang, ${name}!`
})

const isLoading = computed(() =>
  projectStore.isLoading || penggunaStore.isLoading || transaksiStore.isLoading
)

const recentColumns = [
  { key: 'sentAt', label: 'Tanggal' },
  { key: 'projectName', label: 'Project' },
  { key: 'userName', label: 'Pengguna' },
  { key: 'title', label: 'Judul' },
  { key: 'status', label: 'Status', width: '100px' },
]

const recentData = computed(() =>
  transaksiStore.recentTransaksi.map((t) => ({
    id: t.id,
    sentAt: t.sentAt,
    projectName: t.projectName,
    userName: t.userName,
    title: t.title,
    status: t.status,
  }))
)

onMounted(async () => {
  await Promise.all([
    projectStore.fetchProjects(),
    penggunaStore.fetchPengguna(),
    transaksiStore.fetchTransaksi(),
  ])
})
</script>

<template>
  <DefaultLayout>
    <div class="p-6">
      <PageHeader title="Dashboard" :subtitle="greeting" />

      <!-- Stats -->
      <BaseSkeleton v-if="isLoading" type="card" :count="4" />
      <div v-else class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Project"
          :value="projectStore.projects.length"
          :icon="FolderIcon"
          color="indigo"
        />
        <StatCard
          title="Total Pengguna"
          :value="penggunaStore.penggunaList.length"
          :icon="UsersIcon"
          color="blue"
        />
        <StatCard
          title="Notifikasi Berhasil"
          :value="transaksiStore.successCount"
          :icon="CheckCircleIcon"
          color="green"
        />
        <StatCard
          title="Notifikasi Gagal"
          :value="transaksiStore.failedCount"
          :icon="XCircleIcon"
          color="red"
        />
      </div>

      <!-- Recent Transactions -->
      <BaseCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-800">Transaksi Terakhir</h3>
            <button
              type="button"
              class="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
              @click="router.push('/transaksi')"
            >
              Lihat Semua →
            </button>
          </div>
        </template>

        <BaseTable
          :columns="recentColumns"
          :data="recentData"
          :loading="transaksiStore.isLoading"
          empty-message="Belum ada transaksi."
        >
          <template #cell-sentAt="{ row }">
            {{ formatTimestamp(row.sentAt) }}
          </template>
          <template #cell-status="{ row }">
            <span
              class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
              :class="row.status === 'success'
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'"
            >
              {{ row.status === 'success' ? 'Berhasil' : 'Gagal' }}
            </span>
          </template>
        </BaseTable>
      </BaseCard>

      <!-- Quick Actions -->
      <div class="mt-6 flex flex-wrap gap-3">
        <BaseButton variant="secondary" @click="router.push('/projects')">
          Tambah Project
        </BaseButton>
        <BaseButton variant="secondary" @click="router.push('/pengguna')">
          Tambah Pengguna
        </BaseButton>
        <BaseButton variant="primary" @click="router.push('/transaksi')">
          Kirim Notifikasi
        </BaseButton>
      </div>
    </div>
  </DefaultLayout>
</template>

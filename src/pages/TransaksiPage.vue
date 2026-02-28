<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  PaperAirplaneIcon,
  EyeIcon,
  ArrowPathIcon,
} from '@heroicons/vue/24/outline'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseTable from '@/components/ui/BaseTable.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import SendNotificationModal from '@/components/transaksi/SendNotificationModal.vue'
import TransaksiDetailModal from '@/components/transaksi/TransaksiDetailModal.vue'
import { useTransaksiStore } from '@/stores/transaksiStore'
import { useProjectStore } from '@/stores/projectStore'
import { usePenggunaStore } from '@/stores/penggunaStore'
import { formatTimestamp } from '@/utils/helpers'
import type { FcmTransaction, SendNotificationForm } from '@/types/transaksi'

const transaksiStore = useTransaksiStore()
const projectStore = useProjectStore()
const penggunaStore = usePenggunaStore()

const showSendModal = ref(false)
const showDetailModal = ref(false)
const selectedTransaksi = ref<FcmTransaction | null>(null)
const prefillData = ref<SendNotificationForm | null>(null)
const filterProjectId = ref('')
const filterStatus = ref('')

const columns = [
  { key: 'no', label: 'No', width: '60px' },
  { key: 'sentAt', label: 'Tanggal' },
  { key: 'projectName', label: 'Project' },
  { key: 'userName', label: 'Pengguna' },
  { key: 'title', label: 'Judul' },
  { key: 'status', label: 'Status', width: '100px' },
]

const filteredTransaksi = computed(() => {
  let list = transaksiStore.allTransaksi
  if (filterProjectId.value) {
    list = list.filter((t) => t.projectId === filterProjectId.value)
  }
  if (filterStatus.value) {
    list = list.filter((t) => t.status === filterStatus.value)
  }
  return list
})

const tableData = computed(() =>
  filteredTransaksi.value.map((t, i) => ({
    id: t.id,
    no: i + 1,
    sentAt: t.sentAt,
    projectName: t.projectName,
    userName: t.userName,
    title: t.title,
    status: t.status,
    _raw: t,
  }))
)

const filterProjectOptions = computed(() => [
  { label: 'Semua Project', value: '' },
  ...projectStore.projectOptions,
])

const filterStatusOptions = [
  { label: 'Semua Status', value: '' },
  { label: 'Berhasil', value: 'success' },
  { label: 'Gagal', value: 'failed' },
]

onMounted(async () => {
  await Promise.all([
    transaksiStore.fetchTransaksi(),
    projectStore.fetchProjects(),
    penggunaStore.fetchPengguna(),
  ])
})

function openSendModal() {
  prefillData.value = null
  showSendModal.value = true
}

function openDetail(row: Record<string, unknown>) {
  selectedTransaksi.value = row._raw as FcmTransaction
  showDetailModal.value = true
}

function handleResend(transaksi: FcmTransaction) {
  showDetailModal.value = false
  const dataArr = transaksi.data
    ? Object.entries(transaksi.data).map(([key, value]) => ({ key, value }))
    : []
  prefillData.value = {
    projectId: transaksi.projectId,
    userId: transaksi.userId,
    title: transaksi.title,
    body: transaksi.body,
    imageUrl: transaksi.imageUrl,
    data: dataArr,
  }
  showSendModal.value = true
}
</script>

<template>
  <DefaultLayout>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Transaksi FCM</h1>
        <p class="mt-1 text-sm text-gray-500">Kirim dan kelola push notification</p>
      </div>
      <BaseButton variant="primary" @click="openSendModal">
        <PaperAirplaneIcon class="h-4 w-4 mr-1.5" />
        Kirim Notifikasi
      </BaseButton>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <p class="text-sm text-gray-500">Total Transaksi</p>
        <p class="text-2xl font-bold text-gray-800">{{ transaksiStore.transaksiCount }}</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <p class="text-sm text-gray-500">Berhasil</p>
        <p class="text-2xl font-bold text-green-600">{{ transaksiStore.successCount }}</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <p class="text-sm text-gray-500">Gagal</p>
        <p class="text-2xl font-bold text-red-600">{{ transaksiStore.failedCount }}</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-3 mb-4">
      <div class="w-full sm:w-64">
        <select
          v-model="filterProjectId"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        >
          <option
            v-for="opt in filterProjectOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
      </div>
      <div class="w-full sm:w-48">
        <select
          v-model="filterStatus"
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
        >
          <option
            v-for="opt in filterStatusOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <BaseCard :padding="false">
      <BaseTable
        :columns="columns"
        :data="tableData"
        :loading="transaksiStore.isLoading"
        empty-message="Belum ada transaksi. Kirim notifikasi pertama Anda."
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

        <template #actions="{ row }">
          <div class="flex items-center justify-end gap-2">
            <button
              type="button"
              class="text-indigo-600 hover:text-indigo-800 transition-colors"
              title="Detail"
              @click="openDetail(row)"
            >
              <EyeIcon class="h-4 w-4" />
            </button>
            <button
              type="button"
              class="text-gray-500 hover:text-gray-700 transition-colors"
              title="Kirim Ulang"
              @click="handleResend(row._raw as FcmTransaction)"
            >
              <ArrowPathIcon class="h-4 w-4" />
            </button>
          </div>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Send Modal -->
    <SendNotificationModal
      :is-open="showSendModal"
      :prefill-data="prefillData"
      @close="showSendModal = false"
      @sent="() => {}"
    />

    <!-- Detail Modal -->
    <TransaksiDetailModal
      :is-open="showDetailModal"
      :transaksi="selectedTransaksi"
      @close="showDetailModal = false"
      @resend="handleResend"
    />
  </div>
  </DefaultLayout>
</template>

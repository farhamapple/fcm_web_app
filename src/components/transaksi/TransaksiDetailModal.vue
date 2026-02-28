<script setup lang="ts">
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { ClipboardDocumentIcon } from '@heroicons/vue/24/outline'
import type { FcmTransaction } from '@/types/transaksi'
import { formatTimestamp, copyToClipboard } from '@/utils/helpers'
import { useToast } from 'vue-toastification'

interface Props {
  isOpen: boolean
  transaksi: FcmTransaction | null
}

defineProps<Props>()

const emit = defineEmits<{
  close: []
  resend: [transaksi: FcmTransaction]
}>()

const toast = useToast()

async function copyToken(token: string) {
  const success = await copyToClipboard(token)
  if (success) {
    toast.success('Token berhasil disalin')
  } else {
    toast.error('Gagal menyalin token')
  }
}

function formatResponse(response: string): string {
  try {
    return JSON.stringify(JSON.parse(response), null, 2)
  } catch {
    return response || '-'
  }
}
</script>

<template>
  <BaseModal
    :is-open="isOpen"
    title="Detail Transaksi"
    size="lg"
    @close="emit('close')"
  >
    <div v-if="transaksi">
      <!-- Info Pengiriman -->
      <div class="mb-6">
        <h4 class="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wider">Info Pengiriman</h4>
        <dl class="grid grid-cols-1 gap-2 text-sm">
          <div class="flex">
            <dt class="w-32 text-gray-500 flex-shrink-0">Project</dt>
            <dd class="text-gray-800">{{ transaksi.projectName }}</dd>
          </div>
          <div class="flex">
            <dt class="w-32 text-gray-500 flex-shrink-0">Pengguna</dt>
            <dd class="text-gray-800">{{ transaksi.userName }}</dd>
          </div>
          <div class="flex items-start">
            <dt class="w-32 text-gray-500 flex-shrink-0">Token FCM</dt>
            <dd class="text-gray-800 break-all font-mono text-xs flex-1">
              {{ transaksi.fcmToken }}
              <button
                type="button"
                class="ml-1 text-gray-400 hover:text-indigo-600 transition-colors inline-flex"
                @click="copyToken(transaksi.fcmToken)"
              >
                <ClipboardDocumentIcon class="h-4 w-4" />
              </button>
            </dd>
          </div>
        </dl>
      </div>

      <!-- Konten Notifikasi -->
      <div class="mb-6 border-t border-gray-200 pt-4">
        <h4 class="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wider">Konten Notifikasi</h4>
        <dl class="grid grid-cols-1 gap-2 text-sm">
          <div class="flex">
            <dt class="w-32 text-gray-500 flex-shrink-0">Judul</dt>
            <dd class="text-gray-800">{{ transaksi.title }}</dd>
          </div>
          <div class="flex">
            <dt class="w-32 text-gray-500 flex-shrink-0">Isi</dt>
            <dd class="text-gray-800">{{ transaksi.body }}</dd>
          </div>
          <div v-if="transaksi.imageUrl" class="flex items-start">
            <dt class="w-32 text-gray-500 flex-shrink-0">Image</dt>
            <dd>
              <img :src="transaksi.imageUrl" alt="Notification image" class="w-32 h-20 object-cover rounded" />
            </dd>
          </div>
          <div v-if="transaksi.data && Object.keys(transaksi.data).length > 0" class="flex items-start">
            <dt class="w-32 text-gray-500 flex-shrink-0">Custom Data</dt>
            <dd class="text-gray-800">
              <div
                v-for="(val, key) in transaksi.data"
                :key="key"
                class="font-mono text-xs"
              >
                <span class="text-indigo-600">{{ key }}</span>: {{ val }}
              </div>
            </dd>
          </div>
        </dl>
      </div>

      <!-- Status -->
      <div class="border-t border-gray-200 pt-4">
        <h4 class="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wider">Status</h4>
        <dl class="grid grid-cols-1 gap-2 text-sm">
          <div class="flex items-center">
            <dt class="w-32 text-gray-500 flex-shrink-0">Status</dt>
            <dd>
              <span
                class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                :class="transaksi.status === 'success'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'"
              >
                {{ transaksi.status === 'success' ? 'Berhasil' : 'Gagal' }}
              </span>
            </dd>
          </div>
          <div v-if="transaksi.errorMessage" class="flex items-start">
            <dt class="w-32 text-gray-500 flex-shrink-0">Error</dt>
            <dd class="text-red-600">{{ transaksi.errorMessage }}</dd>
          </div>
          <div class="flex items-start">
            <dt class="w-32 text-gray-500 flex-shrink-0">Response</dt>
            <dd class="flex-1">
              <pre class="bg-gray-50 rounded p-2 text-xs font-mono overflow-x-auto">{{ formatResponse(transaksi.response) }}</pre>
            </dd>
          </div>
          <div class="flex">
            <dt class="w-32 text-gray-500 flex-shrink-0">Waktu Kirim</dt>
            <dd class="text-gray-800">{{ formatTimestamp(transaksi.sentAt) }}</dd>
          </div>
        </dl>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-3">
        <BaseButton variant="secondary" @click="emit('close')">
          Tutup
        </BaseButton>
        <BaseButton
          v-if="transaksi"
          variant="primary"
          @click="emit('resend', transaksi)"
        >
          Kirim Ulang
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>

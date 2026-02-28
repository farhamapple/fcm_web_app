<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useForm, useField } from 'vee-validate'
import * as yup from 'yup'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseTextarea from '@/components/ui/BaseTextarea.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import KeyValueInput from '@/components/ui/KeyValueInput.vue'
import { useTransaksiStore } from '@/stores/transaksiStore'
import { useProjectStore } from '@/stores/projectStore'
import { usePenggunaStore } from '@/stores/penggunaStore'
import type { SendNotificationForm } from '@/types/transaksi'

interface Props {
  isOpen: boolean
  prefillData: SendNotificationForm | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  sent: []
}>()

const transaksiStore = useTransaksiStore()
const projectStore = useProjectStore()
const penggunaStore = usePenggunaStore()

const submitting = ref(false)
const customData = ref<{ key: string; value: string }[]>([])

const schema = yup.object({
  projectId: yup.string().required('Project wajib dipilih'),
  userId: yup.string().required('Pengguna wajib dipilih'),
  title: yup.string().required('Judul wajib diisi').max(100, 'Judul maksimal 100 karakter'),
  body: yup.string().required('Isi notifikasi wajib diisi').max(500, 'Isi maksimal 500 karakter'),
  imageUrl: yup.string().url('Format URL tidak valid').default(''),
})

const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
})

const { value: projectId, errorMessage: projectIdError } = useField<string>('projectId')
const { value: userId, errorMessage: userIdError } = useField<string>('userId')
const { value: title, errorMessage: titleError } = useField<string>('title')
const { value: body, errorMessage: bodyError } = useField<string>('body')
const { value: imageUrl, errorMessage: imageUrlError } = useField<string>('imageUrl')

const penggunaOptions = computed(() => {
  if (!projectId.value) return []
  return penggunaStore.penggunaList
    .filter((p) => p.projectId === projectId.value && p.isActive)
    .map((p) => ({
      label: `${p.userName} (${p.deviceInfo || 'Unknown'})`,
      value: p.id,
    }))
})

watch(projectId, () => {
  userId.value = ''
})

watch(
  () => props.isOpen,
  (val) => {
    if (val && props.prefillData) {
      resetForm({
        values: {
          projectId: props.prefillData.projectId,
          userId: props.prefillData.userId,
          title: props.prefillData.title,
          body: props.prefillData.body,
          imageUrl: props.prefillData.imageUrl || '',
        },
      })
      customData.value = props.prefillData.data?.length
        ? [...props.prefillData.data]
        : []
    } else if (val) {
      resetForm({
        values: {
          projectId: '',
          userId: '',
          title: '',
          body: '',
          imageUrl: '',
        },
      })
      customData.value = []
    }
  }
)

const onSubmit = handleSubmit(async (values) => {
  submitting.value = true
  try {
    await transaksiStore.sendNotification({
      projectId: values.projectId,
      userId: values.userId,
      title: values.title,
      body: values.body,
      imageUrl: values.imageUrl || '',
      data: customData.value.filter((d) => d.key.trim() !== ''),
    })
    emit('sent')
    emit('close')
  } catch {
    // Error handled in store
  } finally {
    submitting.value = false
  }
})
</script>

<template>
  <BaseModal
    :is-open="isOpen"
    title="Kirim Notifikasi"
    size="lg"
    @close="emit('close')"
  >
    <form @submit.prevent="onSubmit">
      <BaseSelect
        v-model="projectId"
        label="Project Firebase"
        :options="projectStore.projectOptions"
        placeholder="-- Pilih Project --"
        :error="projectIdError || ''"
      />
      <BaseSelect
        v-model="userId"
        label="Pengguna"
        :options="penggunaOptions"
        :placeholder="projectId ? '-- Pilih Pengguna --' : '-- Pilih project terlebih dahulu --'"
        :disabled="!projectId"
        :error="userIdError || ''"
      />

      <div class="border-t border-gray-200 my-4 pt-4">
        <h4 class="text-sm font-medium text-gray-700 mb-3">Konten Notifikasi</h4>
        <BaseInput
          v-model="title"
          label="Judul"
          placeholder="Judul notifikasi"
          :error="titleError || ''"
        />
        <BaseTextarea
          v-model="body"
          label="Isi Notifikasi"
          placeholder="Isi pesan notifikasi"
          :error="bodyError || ''"
          :rows="3"
        />
        <BaseInput
          v-model="imageUrl"
          label="Image URL (opsional)"
          placeholder="https://example.com/image.png"
          :error="imageUrlError || ''"
        />
      </div>

      <div class="border-t border-gray-200 my-4 pt-4">
        <KeyValueInput v-model="customData" label="Custom Data (opsional)" />
      </div>

      <div class="flex justify-end gap-3 mt-6">
        <BaseButton variant="secondary" @click="emit('close')">
          Batal
        </BaseButton>
        <BaseButton type="submit" variant="primary" :loading="submitting">
          Kirim Notifikasi
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useForm, useField } from 'vee-validate'
import * as yup from 'yup'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseTextarea from '@/components/ui/BaseTextarea.vue'
import BaseSelect from '@/components/ui/BaseSelect.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { usePenggunaStore } from '@/stores/penggunaStore'
import { useProjectStore } from '@/stores/projectStore'
import type { FcmUser } from '@/types/pengguna'

interface Props {
  isOpen: boolean
  pengguna: FcmUser | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const penggunaStore = usePenggunaStore()
const projectStore = useProjectStore()
const submitting = ref(false)
const isEditMode = ref(false)

const schema = yup.object({
  projectId: yup.string().required('Project wajib dipilih'),
  userName: yup.string().required('Nama pengguna wajib diisi'),
  fcmToken: yup.string().required('Token FCM wajib diisi').min(20, 'Token FCM tidak valid'),
  deviceInfo: yup.string().default(''),
})

const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
})

const { value: projectId, errorMessage: projectIdError } = useField<string>('projectId')
const { value: userName, errorMessage: userNameError } = useField<string>('userName')
const { value: fcmToken, errorMessage: fcmTokenError } = useField<string>('fcmToken')
const { value: deviceInfo, errorMessage: deviceInfoError } = useField<string>('deviceInfo')

watch(
  () => props.isOpen,
  (val) => {
    if (val && props.pengguna) {
      isEditMode.value = true
      resetForm({
        values: {
          projectId: props.pengguna.projectId,
          userName: props.pengguna.userName,
          fcmToken: props.pengguna.fcmToken,
          deviceInfo: props.pengguna.deviceInfo,
        },
      })
    } else if (val) {
      isEditMode.value = false
      resetForm({
        values: {
          projectId: '',
          userName: '',
          fcmToken: '',
          deviceInfo: '',
        },
      })
    }
  }
)

const onSubmit = handleSubmit(async (values) => {
  submitting.value = true
  try {
    if (isEditMode.value && props.pengguna) {
      await penggunaStore.updatePengguna(props.pengguna.id, {
        projectId: values.projectId,
        userName: values.userName,
        fcmToken: values.fcmToken,
        deviceInfo: values.deviceInfo || '',
      })
    } else {
      await penggunaStore.addPengguna({
        projectId: values.projectId,
        userName: values.userName,
        fcmToken: values.fcmToken,
        deviceInfo: values.deviceInfo || '',
      })
    }
    emit('saved')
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
    :title="isEditMode ? 'Edit Pengguna FCM' : 'Tambah Pengguna FCM'"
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
      <BaseInput
        v-model="userName"
        label="Nama Pengguna"
        placeholder="Masukkan nama pengguna"
        :error="userNameError || ''"
      />
      <BaseTextarea
        v-model="fcmToken"
        label="Token FCM"
        placeholder="Paste token FCM di sini"
        :error="fcmTokenError || ''"
        :rows="4"
      />
      <BaseInput
        v-model="deviceInfo"
        label="Info Device"
        placeholder="Android, iOS, Web, dll. (opsional)"
        :error="deviceInfoError || ''"
      />

      <div class="flex justify-end gap-3 mt-6">
        <BaseButton variant="secondary" @click="emit('close')">
          Batal
        </BaseButton>
        <BaseButton type="submit" variant="primary" :loading="submitting">
          {{ isEditMode ? 'Perbarui' : 'Simpan' }}
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

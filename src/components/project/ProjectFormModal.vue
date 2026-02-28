<script setup lang="ts">
import { ref, watch } from 'vue'
import { useForm, useField } from 'vee-validate'
import * as yup from 'yup'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseTextarea from '@/components/ui/BaseTextarea.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useProjectStore } from '@/stores/projectStore'
import type { FirebaseProject } from '@/types/project'

interface Props {
  isOpen: boolean
  project: FirebaseProject | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const projectStore = useProjectStore()
const submitting = ref(false)

const isEditMode = ref(false)

const schema = yup.object({
  projectName: yup.string().required('Nama project wajib diisi'),
  description: yup.string().default(''),
  apiKey: yup.string().required('API Key wajib diisi'),
  authDomain: yup.string().required('Auth Domain wajib diisi'),
  projectId: yup.string().required('Project ID wajib diisi'),
  storageBucket: yup.string().required('Storage Bucket wajib diisi'),
  messagingSenderId: yup.string().required('Messaging Sender ID wajib diisi'),
  appId: yup.string().required('App ID wajib diisi'),
  serverKey: yup.string().required('Server Key wajib diisi'),
})

const { handleSubmit, resetForm } = useForm({
  validationSchema: schema,
})

const { value: projectName, errorMessage: projectNameError } = useField<string>('projectName')
const { value: description, errorMessage: descriptionError } = useField<string>('description')
const { value: apiKey, errorMessage: apiKeyError } = useField<string>('apiKey')
const { value: authDomain, errorMessage: authDomainError } = useField<string>('authDomain')
const { value: projectId, errorMessage: projectIdError } = useField<string>('projectId')
const { value: storageBucket, errorMessage: storageBucketError } = useField<string>('storageBucket')
const { value: messagingSenderId, errorMessage: messagingSenderIdError } = useField<string>('messagingSenderId')
const { value: appId, errorMessage: appIdError } = useField<string>('appId')
const { value: serverKey, errorMessage: serverKeyError } = useField<string>('serverKey')

watch(
  () => props.isOpen,
  (val) => {
    if (val && props.project) {
      isEditMode.value = true
      resetForm({
        values: {
          projectName: props.project.projectName,
          description: props.project.description,
          apiKey: props.project.firebaseConfig.apiKey,
          authDomain: props.project.firebaseConfig.authDomain,
          projectId: props.project.firebaseConfig.projectId,
          storageBucket: props.project.firebaseConfig.storageBucket,
          messagingSenderId: props.project.firebaseConfig.messagingSenderId,
          appId: props.project.firebaseConfig.appId,
          serverKey: props.project.serverKey,
        },
      })
    } else if (val) {
      isEditMode.value = false
      resetForm({
        values: {
          projectName: '',
          description: '',
          apiKey: '',
          authDomain: '',
          projectId: '',
          storageBucket: '',
          messagingSenderId: '',
          appId: '',
          serverKey: '',
        },
      })
    }
  }
)

const onSubmit = handleSubmit(async (values) => {
  submitting.value = true
  try {
    if (isEditMode.value && props.project) {
      await projectStore.updateProject(props.project.id, {
        projectName: values.projectName,
        description: values.description || '',
        apiKey: values.apiKey,
        authDomain: values.authDomain,
        projectId: values.projectId,
        storageBucket: values.storageBucket,
        messagingSenderId: values.messagingSenderId,
        appId: values.appId,
        serverKey: values.serverKey,
      })
    } else {
      await projectStore.addProject({
        projectName: values.projectName,
        description: values.description || '',
        apiKey: values.apiKey,
        authDomain: values.authDomain,
        projectId: values.projectId,
        storageBucket: values.storageBucket,
        messagingSenderId: values.messagingSenderId,
        appId: values.appId,
        serverKey: values.serverKey,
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
    :title="isEditMode ? 'Edit Project' : 'Tambah Project'"
    size="lg"
    @close="emit('close')"
  >
    <form @submit.prevent="onSubmit">
      <BaseInput
        v-model="projectName"
        label="Nama Project"
        placeholder="Nama project Firebase"
        :error="projectNameError || ''"
      />
      <BaseTextarea
        v-model="description"
        label="Deskripsi"
        placeholder="Deskripsi project (opsional)"
        :error="descriptionError || ''"
        :rows="2"
      />

      <div class="border-t border-gray-200 my-4 pt-4">
        <h4 class="text-sm font-medium text-gray-700 mb-3">Firebase Config</h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <BaseInput
            v-model="apiKey"
            label="API Key"
            placeholder="AIza..."
            :error="apiKeyError || ''"
          />
          <BaseInput
            v-model="authDomain"
            label="Auth Domain"
            placeholder="project.firebaseapp.com"
            :error="authDomainError || ''"
          />
          <BaseInput
            v-model="projectId"
            label="Project ID"
            placeholder="my-project-id"
            :error="projectIdError || ''"
          />
          <BaseInput
            v-model="storageBucket"
            label="Storage Bucket"
            placeholder="project.appspot.com"
            :error="storageBucketError || ''"
          />
          <BaseInput
            v-model="messagingSenderId"
            label="Messaging Sender ID"
            placeholder="123456789"
            :error="messagingSenderIdError || ''"
          />
          <BaseInput
            v-model="appId"
            label="App ID"
            placeholder="1:123:web:abc"
            :error="appIdError || ''"
          />
        </div>
      </div>

      <div class="border-t border-gray-200 my-4 pt-4">
        <BaseTextarea
          v-model="serverKey"
          label="Server Key (untuk FCM Legacy API)"
          placeholder="Server key dari Firebase Console > Project Settings > Cloud Messaging"
          :error="serverKeyError || ''"
          :rows="3"
        />
      </div>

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

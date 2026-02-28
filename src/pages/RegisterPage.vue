<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useForm, useField } from 'vee-validate'
import * as yup from 'yup'
import AuthLayout from '@/layouts/AuthLayout.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useAuthStore } from '@/stores/authStore'
import { ref } from 'vue'

const router = useRouter()
const authStore = useAuthStore()
const submitting = ref(false)

const schema = yup.object({
  displayName: yup.string().required('Nama wajib diisi'),
  email: yup.string().required('Email wajib diisi').email('Format email tidak valid'),
  password: yup.string().required('Password wajib diisi').min(6, 'Password minimal 6 karakter'),
  confirmPassword: yup
    .string()
    .required('Konfirmasi password wajib diisi')
    .oneOf([yup.ref('password')], 'Password tidak cocok'),
})

const { handleSubmit } = useForm({
  validationSchema: schema,
})

const { value: displayName, errorMessage: displayNameError } = useField<string>('displayName')
const { value: email, errorMessage: emailError } = useField<string>('email')
const { value: password, errorMessage: passwordError } = useField<string>('password')
const { value: confirmPassword, errorMessage: confirmPasswordError } = useField<string>('confirmPassword')

const onSubmit = handleSubmit(async (values) => {
  submitting.value = true
  try {
    await authStore.register({
      displayName: values.displayName,
      email: values.email,
      password: values.password,
      confirmPassword: values.confirmPassword,
    })
    router.push('/dashboard')
  } catch {
    // Error is handled in the store
  } finally {
    submitting.value = false
  }
})
</script>

<template>
  <AuthLayout>
    <h2 class="text-xl font-semibold text-gray-800 mb-6 text-center">Daftar Akun Baru</h2>
    <form @submit.prevent="onSubmit">
      <BaseInput
        v-model="displayName"
        label="Nama Lengkap"
        type="text"
        placeholder="Masukkan nama lengkap"
        :error="displayNameError || ''"
      />
      <BaseInput
        v-model="email"
        label="Email"
        type="email"
        placeholder="Masukkan email"
        :error="emailError || ''"
      />
      <BaseInput
        v-model="password"
        label="Password"
        type="password"
        placeholder="Masukkan password"
        :error="passwordError || ''"
      />
      <BaseInput
        v-model="confirmPassword"
        label="Konfirmasi Password"
        type="password"
        placeholder="Masukkan ulang password"
        :error="confirmPasswordError || ''"
      />
      <div class="mt-6">
        <BaseButton type="submit" variant="primary" :loading="submitting" full-width>
          Daftar
        </BaseButton>
      </div>
    </form>
    <p class="mt-4 text-center text-sm text-gray-600">
      Sudah punya akun?
      <router-link to="/login" class="text-indigo-600 hover:text-indigo-500 font-medium">
        Masuk di sini
      </router-link>
    </p>
  </AuthLayout>
</template>

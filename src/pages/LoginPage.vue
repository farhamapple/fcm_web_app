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
  email: yup.string().required('Email wajib diisi').email('Format email tidak valid'),
  password: yup.string().required('Password wajib diisi'),
})

const { handleSubmit } = useForm({
  validationSchema: schema,
})

const { value: email, errorMessage: emailError } = useField<string>('email')
const { value: password, errorMessage: passwordError } = useField<string>('password')

const onSubmit = handleSubmit(async (values) => {
  submitting.value = true
  try {
    await authStore.login({
      email: values.email,
      password: values.password,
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
    <h2 class="text-xl font-semibold text-gray-800 mb-6 text-center">Masuk ke Akun</h2>
    <form @submit.prevent="onSubmit">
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
      <div class="mt-6">
        <BaseButton type="submit" variant="primary" :loading="submitting" full-width>
          Masuk
        </BaseButton>
      </div>
    </form>
    <p class="mt-4 text-center text-sm text-gray-600">
      Belum punya akun?
      <router-link to="/register" class="text-indigo-600 hover:text-indigo-500 font-medium">
        Daftar di sini
      </router-link>
    </p>
  </AuthLayout>
</template>

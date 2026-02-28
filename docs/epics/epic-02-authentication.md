# Epic 02 — Authentication (Register, Login, Logout)

## Overview
Implementasi sistem autentikasi menggunakan Firebase Auth dengan fitur Register, Login, dan Logout. Termasuk auth state management, route guards, dan UI components.

---

## Story 2.1: TypeScript Types untuk Auth

### Task 2.1.1: Buat interface dan types
**Subtasks:**
1. Buat `src/types/auth.ts`:
   ```ts
   export interface AuthUser {
     uid: string
     email: string | null
     displayName: string | null
     photoURL: string | null
   }

   export interface LoginForm {
     email: string
     password: string
   }

   export interface RegisterForm {
     displayName: string
     email: string
     password: string
     confirmPassword: string
   }

   export interface AuthState {
     user: AuthUser | null
     isAuthenticated: boolean
     isLoading: boolean
     error: string | null
   }
   ```

---

## Story 2.2: Auth Store (Pinia)

### Task 2.2.1: Buat useAuthStore
**Subtasks:**
1. Buat `src/stores/authStore.ts`:
   - State: `user`, `isAuthenticated`, `isLoading`, `error`
   - Getters: `currentUser`, `userDisplayName`, `isLoggedIn`
   - Actions:
     - `register(form: RegisterForm)` — createUserWithEmailAndPassword + updateProfile
     - `login(form: LoginForm)` — signInWithEmailAndPassword
     - `logout()` — signOut
     - `setUser(user: AuthUser | null)` — update state
     - `initAuthListener()` — onAuthStateChanged listener
2. Import `auth` dari `src/config/firebase.ts`.
3. Gunakan `try/catch` di setiap action async.
4. Set `isLoading = true` sebelum operasi, `false` di finally block.

---

## Story 2.3: Firebase Error Handler Utility

### Task 2.3.1: Buat error message mapper
**Subtasks:**
1. Buat `src/utils/firebaseErrors.ts`:
   ```ts
   export function getFirebaseErrorMessage(errorCode: string): string {
     const errorMessages: Record<string, string> = {
       'auth/email-already-in-use': 'Email sudah terdaftar',
       'auth/wrong-password': 'Password salah',
       'auth/user-not-found': 'Akun tidak ditemukan',
       'auth/weak-password': 'Password terlalu lemah (minimal 6 karakter)',
       'auth/invalid-email': 'Format email tidak valid',
       'auth/invalid-credential': 'Email atau password salah',
       'auth/too-many-requests': 'Terlalu banyak percobaan, coba lagi nanti',
       'auth/network-request-failed': 'Koneksi jaringan bermasalah',
       'permission-denied': 'Anda tidak memiliki akses',
     }
     return errorMessages[errorCode] || 'Terjadi kesalahan, silakan coba lagi'
   }
   ```

---

## Story 2.4: Auth Layout

### Task 2.4.1: Buat AuthLayout.vue
**Subtasks:**
1. Buat `src/layouts/AuthLayout.vue`:
   - Layout centered di tengah halaman.
   - Background: `bg-gray-50 min-h-screen`.
   - Container card: `bg-white shadow-lg rounded-xl p-8 max-w-md mx-auto mt-20`.
   - Logo/Title aplikasi di atas form.
   - Slot untuk konten (form login/register).
2. Styling menggunakan Tailwind utility classes.

---

## Story 2.5: Komponen UI Reusable (Auth)

### Task 2.5.1: Buat BaseInput.vue
**Subtasks:**
1. Buat `src/components/ui/BaseInput.vue`:
   - Props: `modelValue`, `label`, `type`, `placeholder`, `error`, `disabled`, `id`
   - Emit: `update:modelValue`
   - Support v-model binding
   - Tampilkan label di atas input
   - Tampilkan error message di bawah input (text-red-600)
   - Styling: Tailwind form input classes
   - Support `type="password"` dengan toggle visibility (opsional)

### Task 2.5.2: Buat BaseButton.vue
**Subtasks:**
1. Buat `src/components/ui/BaseButton.vue`:
   - Props: `type` ('button' | 'submit'), `variant` ('primary' | 'secondary' | 'danger'), `loading`, `disabled`, `fullWidth`
   - Slot default untuk label text
   - Loading state: tampilkan spinner icon + "Loading..."
   - Disabled state: opacity-50, cursor-not-allowed
   - Variant styles:
     - primary: `bg-indigo-600 hover:bg-indigo-700 text-white`
     - secondary: `bg-gray-200 hover:bg-gray-300 text-gray-800`
     - danger: `bg-red-600 hover:bg-red-700 text-white`

---

## Story 2.6: Halaman Register

### Task 2.6.1: Buat RegisterPage.vue
**Subtasks:**
1. Buat `src/pages/RegisterPage.vue`:
   - Gunakan `AuthLayout` sebagai wrapper.
   - Form fields:
     - Nama Lengkap (text)
     - Email (email)
     - Password (password)
     - Konfirmasi Password (password)
   - Tombol "Daftar" (BaseButton, variant primary, fullWidth)
   - Link ke halaman Login: "Sudah punya akun? Masuk di sini"
2. Integrate VeeValidate + Yup:
   - `useForm()` dengan validation schema:
     - displayName: `string().required('Nama wajib diisi')`
     - email: `string().required('Email wajib diisi').email('Format email tidak valid')`
     - password: `string().required('Password wajib diisi').min(6, 'Password minimal 6 karakter')`
     - confirmPassword: `string().required('Konfirmasi password wajib diisi').oneOf([ref('password')], 'Password tidak cocok')`
   - `useField()` untuk setiap field
3. Submit handler:
   - Call `authStore.register(values)`
   - Jika berhasil: toast success + redirect ke /dashboard
   - Jika gagal: toast error dengan pesan dari `getFirebaseErrorMessage()`

---

## Story 2.7: Halaman Login

### Task 2.7.1: Buat LoginPage.vue
**Subtasks:**
1. Buat `src/pages/LoginPage.vue`:
   - Gunakan `AuthLayout` sebagai wrapper.
   - Form fields:
     - Email (email)
     - Password (password)
   - Tombol "Masuk" (BaseButton, variant primary, fullWidth)
   - Link ke halaman Register: "Belum punya akun? Daftar di sini"
2. Integrate VeeValidate + Yup:
   - Validation schema:
     - email: `string().required('Email wajib diisi').email('Format email tidak valid')`
     - password: `string().required('Password wajib diisi')`
3. Submit handler:
   - Call `authStore.login(values)`
   - Jika berhasil: toast success + redirect ke /dashboard
   - Jika gagal: toast error

---

## Story 2.8: Router Setup & Auth Guard

### Task 2.8.1: Buat router dengan auth guard
**Subtasks:**
1. Buat `src/router/index.ts`:
   ```ts
   import { createRouter, createWebHistory } from 'vue-router'
   import { auth } from '@/config/firebase'
   import { onAuthStateChanged } from 'firebase/auth'

   const router = createRouter({
     history: createWebHistory(),
     routes: [
       {
         path: '/',
         redirect: '/dashboard',
       },
       {
         path: '/login',
         name: 'Login',
         component: () => import('@/pages/LoginPage.vue'),
         meta: { requiresAuth: false, title: 'Login' },
       },
       {
         path: '/register',
         name: 'Register',
         component: () => import('@/pages/RegisterPage.vue'),
         meta: { requiresAuth: false, title: 'Daftar' },
       },
       {
         path: '/dashboard',
         name: 'Dashboard',
         component: () => import('@/pages/DashboardPage.vue'),
         meta: { requiresAuth: true, title: 'Dashboard' },
       },
       // ... routes lain akan ditambahkan di epic selanjutnya
     ],
   })
   ```
2. Implementasi navigation guard `beforeEach`:
   - Buat helper function `getCurrentUser()` yang return Promise (resolve pada onAuthStateChanged).
   - Jika route `requiresAuth: true` dan user belum login → redirect `/login`.
   - Jika user sudah login dan akses `/login` atau `/register` → redirect `/dashboard`.
   - Set `document.title` berdasarkan `route.meta.title`.

---

## Story 2.9: Init Auth Listener di App

### Task 2.9.1: Setup onAuthStateChanged di App.vue
**Subtasks:**
1. Update `src/App.vue`:
   - Import `useAuthStore`
   - Di `onMounted()` atau `<script setup>`, panggil `authStore.initAuthListener()`
   - Tampilkan loading indicator saat `authStore.isLoading` (awal load, cek auth state)
   - Setelah auth state resolved, render `<RouterView />`

---

## Story 2.10: Validasi & Testing Auth Flow

### Task 2.10.1: Validasi semua auth flow
**Subtasks:**
1. Jalankan `npm run build` — pastikan tidak ada error.
2. Jalankan `npm run dev`:
   - Buka `/register` — form muncul, validasi bekerja.
   - Buka `/login` — form muncul, validasi bekerja.
   - Akses `/dashboard` tanpa login → redirect ke `/login`.
   - Akses `/login` saat sudah login → redirect ke `/dashboard`.
3. Pastikan tidak ada TypeScript errors.
4. Pastikan tidak ada console errors.

---

## Definition of Done (Epic 02)
- [ ] Register page berfungsi (form, validasi, Firebase Auth)
- [ ] Login page berfungsi (form, validasi, Firebase Auth)
- [ ] Logout berfungsi (sign out, redirect)
- [ ] Auth state tersimpan di Pinia store
- [ ] Route guard melindungi protected routes
- [ ] Error messages user-friendly (bahasa Indonesia)
- [ ] Toast notifications muncul untuk success/error
- [ ] `npm run build` pass tanpa error

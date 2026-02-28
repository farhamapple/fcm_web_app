# Copilot Agent Instructions — FCM Web App

## Project Overview
Aplikasi web sederhana berbasis **Vue 3 + Vite** dengan **Tailwind CSS** dan **Firebase (Auth + Firestore + FCM)** untuk mencatat pengguna FCM dan melakukan testing push notification.

---

## Tech Stack (WAJIB diikuti)
| Layer | Technology |
|-------|-----------|
| Framework | Vue 3 (Composition API + `<script setup>`) |
| Build Tool | Vite 5+ |
| Styling | Tailwind CSS 3+ |
| Router | Vue Router 4 |
| State | Pinia |
| Backend | Firebase 10+ (Auth, Firestore, Cloud Messaging) |
| Form Validation | VeeValidate 4 + Yup |
| Notification UI | vue-toastification |
| HTTP (FCM send) | Axios |
| Icons | Heroicons (via @heroicons/vue) |
| Deployment | Firebase Hosting |

---

## Coding Conventions

### General
- Gunakan **TypeScript** (`lang="ts"`) di semua file `.vue` dan `.ts`.
- Semua komponen Vue menggunakan **Composition API** dengan `<script setup lang="ts">`.
- Satu file = satu tanggung jawab (Single Responsibility).
- Penamaan file komponen: **PascalCase** (`UserCard.vue`).
- Penamaan file composable: **camelCase** dengan prefix `use` (`useAuth.ts`).
- Penamaan file store: **camelCase** (`authStore.ts`).

### Folder Structure (Target)
```
src/
├── assets/              # Static assets, Tailwind base
├── components/
│   ├── auth/            # Auth-related components
│   ├── layout/          # Navbar, Sidebar, Footer
│   ├── project/         # Master Project components
│   ├── pengguna/        # Pengguna FCM components
│   ├── transaksi/       # Transaksi FCM components
│   └── ui/              # Reusable UI (Button, Modal, Input, Card, Table)
├── composables/         # useAuth, useFirestore, useFCM, etc.
├── config/              # firebase.ts (init config)
├── layouts/             # DefaultLayout.vue, AuthLayout.vue
├── pages/               # Route-level views (LoginPage, RegisterPage, dll.)
├── router/              # index.ts, guards
├── stores/              # Pinia stores
├── types/               # TypeScript interfaces & types
├── utils/               # Helper functions
├── App.vue
└── main.ts
public/
├── firebase-messaging-sw.js
└── favicon.ico
```

### Tailwind Guidelines
- Gunakan utility classes langsung di template, hindari custom CSS kecuali benar-benar perlu.
- Warna primer: `indigo-600`, sekunder: `gray-600`, danger: `red-600`, success: `green-600`.
- Responsive: mobile-first (`sm:`, `md:`, `lg:`).
- Dark mode: **tidak diperlukan** untuk fase ini.

### Firebase Guidelines
- Semua konfigurasi Firebase di `src/config/firebase.ts`.
- Gunakan **Firestore** (bukan Realtime Database).
- Koleksi Firestore:
  - `firebase_projects` — Master project Firebase
  - `fcm_users` — Data pengguna FCM
  - `fcm_transactions` — Log transaksi pengiriman FCM
- Setiap dokumen harus punya field: `createdAt`, `updatedAt`, `createdBy` (uid).
- Gunakan `serverTimestamp()` untuk timestamps.
- Security rules harus mengamankan data per-user (`request.auth.uid`).

### State Management (Pinia)
- Satu store per domain: `useAuthStore`, `useProjectStore`, `usePenggunaStore`, `useTransaksiStore`.
- Actions untuk operasi async (CRUD Firestore).
- Getters untuk computed/derived state.

### Router & Guards
- Route yang butuh auth dilindungi `meta: { requiresAuth: true }`.
- Navigation guard di `router/index.ts` mengecek auth state.
- Redirect ke `/login` jika belum login.
- Redirect ke `/dashboard` jika sudah login dan akses `/login`.

### Error Handling
- Semua operasi async dibungkus `try/catch`.
- Tampilkan error ke user via toast notification.
- Log error ke console di development.

### Component Guidelines
- Komponen UI reusable (`BaseButton`, `BaseInput`, `BaseModal`, `BaseCard`, `BaseTable`) dibuat di `components/ui/`.
- Props menggunakan `defineProps<T>()` dengan TypeScript interface.
- Emit menggunakan `defineEmits<T>()`.
- Komponen besar dipecah menjadi komponen kecil.

---

## Task Execution Rules (untuk Agent)

1. **Baca `docs/flow.md`** untuk memahami alur aplikasi.
2. **Baca `docs/skill.md`** untuk memahami tech stack.
3. **Eksekusi epic secara berurutan** dari `docs/epics/epic-01-*.md` hingga `epic-07-*.md`.
4. Di setiap epic, kerjakan **story → task → subtask** secara berurutan.
5. Setelah setiap task selesai, **pastikan tidak ada error** (`npm run build` harus pass).
6. **Jangan skip** subtask apapun.
7. Jika butuh environment variable, buat `.env.example` dengan placeholder.
8. Setelah semua epic selesai, jalankan `npm run build` untuk validasi final.
9. Pastikan semua rute bisa diakses dan tidak ada broken link.
10. Buat `README.md` yang lengkap di akhir.

---

## Do NOT
- Jangan gunakan Options API.
- Jangan gunakan jQuery atau library DOM manipulation lainnya.
- Jangan hardcode Firebase config — gunakan environment variables.
- Jangan simpan secret key di client-side code.
- Jangan buat fitur dark mode.
- Jangan gunakan SSR — ini SPA murni.
- Jangan buat backend/server terpisah (gunakan Firebase langsung).

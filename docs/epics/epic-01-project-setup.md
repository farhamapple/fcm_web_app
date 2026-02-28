# Epic 01 — Project Setup & Configuration

## Overview
Inisialisasi project Vue 3 + Vite, install semua dependencies, konfigurasi Tailwind CSS, Firebase, dan setup folder structure.

---

## Story 1.1: Inisialisasi Project Vue 3 + Vite

### Task 1.1.1: Scaffold project dengan Vite
**Subtasks:**
1. Jalankan `npm create vite@latest . -- --template vue-ts` di root folder (atau init manual jika folder sudah ada).
2. Pastikan `package.json` sudah terbuat dengan dependencies dasar (vue, typescript, vite).
3. Jalankan `npm install` untuk install initial dependencies.
4. Jalankan `npm run dev` untuk memastikan project berjalan tanpa error.
5. Hapus boilerplate yang tidak diperlukan (HelloWorld.vue, style.css default content, assets/vue.svg).

### Task 1.1.2: Konfigurasi TypeScript
**Subtasks:**
1. Update `tsconfig.json` dengan strict mode:
   ```json
   {
     "compilerOptions": {
       "target": "ES2020",
       "useDefineForClassFields": true,
       "module": "ESNext",
       "lib": ["ES2020", "DOM", "DOM.Iterable"],
       "skipLibCheck": true,
       "moduleResolution": "bundler",
       "allowImportingTsExtensions": true,
       "isolatedModules": true,
       "moduleDetection": "force",
       "noEmit": true,
       "jsx": "preserve",
       "strict": true,
       "noUnusedLocals": true,
       "noUnusedParameters": true,
       "noFallthroughCasesInSwitch": true,
       "paths": {
         "@/*": ["./src/*"]
       }
     },
     "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"],
     "references": [{ "path": "./tsconfig.node.json" }]
   }
   ```
2. Update `tsconfig.node.json` untuk Vite config.
3. Pastikan path alias `@/` dikonfigurasi di `vite.config.ts`:
   ```ts
   import { defineConfig } from 'vite'
   import vue from '@vitejs/plugin-vue'
   import { resolve } from 'path'

   export default defineConfig({
     plugins: [vue()],
     resolve: {
       alias: {
         '@': resolve(__dirname, 'src'),
       },
     },
   })
   ```

---

## Story 1.2: Install & Konfigurasi Dependencies

### Task 1.2.1: Install production dependencies
**Subtasks:**
1. Jalankan command:
   ```bash
   npm install vue-router@4 pinia firebase axios vee-validate yup vue-toastification@next @heroicons/vue
   ```
2. Verifikasi semua packages terinstall di `package.json`.

### Task 1.2.2: Install dev dependencies
**Subtasks:**
1. Jalankan command:
   ```bash
   npm install -D tailwindcss postcss autoprefixer @tailwindcss/forms
   ```
2. Verifikasi semua dev packages terinstall.

### Task 1.2.3: Konfigurasi Tailwind CSS
**Subtasks:**
1. Jalankan `npx tailwindcss init -p` untuk buat `tailwind.config.js` dan `postcss.config.js`.
2. Update `tailwind.config.js`:
   ```js
   /** @type {import('tailwindcss').Config} */
   export default {
     content: [
       "./index.html",
       "./src/**/*.{vue,js,ts,jsx,tsx}",
     ],
     theme: {
       extend: {},
     },
     plugins: [
       require('@tailwindcss/forms'),
     ],
   }
   ```
3. Buat/update `src/assets/main.css` dengan Tailwind directives:
   ```css
   @tailwind base;
   @tailwind components;
   @tailwind utilities;
   ```
4. Import `src/assets/main.css` di `src/main.ts`.
5. Verifikasi Tailwind berjalan dengan menambahkan class `bg-indigo-600 text-white p-4` di App.vue.

---

## Story 1.3: Setup Folder Structure

### Task 1.3.1: Buat folder structure
**Subtasks:**
1. Buat semua folder yang dibutuhkan:
   ```
   src/components/auth/
   src/components/layout/
   src/components/project/
   src/components/pengguna/
   src/components/transaksi/
   src/components/ui/
   src/composables/
   src/config/
   src/layouts/
   src/pages/
   src/router/
   src/stores/
   src/types/
   src/utils/
   ```
2. Buat placeholder `.gitkeep` di setiap folder kosong (opsional) atau file placeholder.

### Task 1.3.2: Setup environment variables
**Subtasks:**
1. Buat file `.env.example`:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```
2. Buat file `.env` (copy dari `.env.example`, isi dengan placeholder).
3. Tambahkan `.env` ke `.gitignore`.
4. Pastikan `.gitignore` sudah mencakup: `node_modules`, `dist`, `.env`, `.env.local`.

---

## Story 1.4: Konfigurasi Firebase

### Task 1.4.1: Buat Firebase config file
**Subtasks:**
1. Buat `src/config/firebase.ts`:
   ```ts
   import { initializeApp } from 'firebase/app'
   import { getAuth } from 'firebase/auth'
   import { getFirestore } from 'firebase/firestore'

   const firebaseConfig = {
     apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
     authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
     projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
     storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
     messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
     appId: import.meta.env.VITE_FIREBASE_APP_ID,
     measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
   }

   const app = initializeApp(firebaseConfig)
   export const auth = getAuth(app)
   export const db = getFirestore(app)
   export default app
   ```
2. Buat `src/config/env.d.ts` untuk TypeScript environment variable types:
   ```ts
   /// <reference types="vite/client" />
   
   interface ImportMetaEnv {
     readonly VITE_FIREBASE_API_KEY: string
     readonly VITE_FIREBASE_AUTH_DOMAIN: string
     readonly VITE_FIREBASE_PROJECT_ID: string
     readonly VITE_FIREBASE_STORAGE_BUCKET: string
     readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string
     readonly VITE_FIREBASE_APP_ID: string
     readonly VITE_FIREBASE_MEASUREMENT_ID: string
   }
   
   interface ImportMeta {
     readonly env: ImportMetaEnv
   }
   ```

---

## Story 1.5: Setup Main Entry Files

### Task 1.5.1: Konfigurasi main.ts
**Subtasks:**
1. Update `src/main.ts`:
   ```ts
   import { createApp } from 'vue'
   import { createPinia } from 'pinia'
   import Toast, { type PluginOptions } from 'vue-toastification'
   import 'vue-toastification/dist/index.css'
   import App from './App.vue'
   import router from './router'
   import './assets/main.css'

   const toastOptions: PluginOptions = {
     position: 'top-right',
     timeout: 3000,
     closeOnClick: true,
     pauseOnHover: true,
     draggable: true,
   }

   const app = createApp(App)
   app.use(createPinia())
   app.use(router)
   app.use(Toast, toastOptions)
   app.mount('#app')
   ```
2. Pastikan `index.html` memiliki `<div id="app"></div>`.

### Task 1.5.2: Setup App.vue dasar
**Subtasks:**
1. Update `src/App.vue`:
   ```vue
   <script setup lang="ts">
   import { RouterView } from 'vue-router'
   </script>

   <template>
     <RouterView />
   </template>
   ```

### Task 1.5.3: Validasi build
**Subtasks:**
1. Jalankan `npm run build` — pastikan tidak ada error.
2. Jalankan `npm run dev` — pastikan halaman muncul tanpa error di console.

---

## Definition of Done (Epic 01)
- [ ] Project Vue 3 + Vite berjalan dengan `npm run dev`
- [ ] TypeScript strict mode aktif
- [ ] Tailwind CSS berfungsi (utility class terrender)
- [ ] Semua dependencies terinstall
- [ ] Folder structure sesuai spesifikasi
- [ ] Firebase config terbuat dan bisa di-import
- [ ] Environment variables terkonfigurasi
- [ ] `npm run build` pass tanpa error

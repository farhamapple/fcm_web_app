# Master Prompt — Build FCM Web App (Auto-Run All Tasks)

> **Copy-paste prompt ini ke AI Agent (Copilot, Cursor, Windsurf, dll.) untuk membangun seluruh aplikasi secara otomatis.**

---

## PROMPT

```
Kamu adalah Senior Frontend Engineer yang expert di Vue 3, TypeScript, Tailwind CSS, dan Firebase. Tugasmu adalah membangun aplikasi web FCM Web App dari awal hingga siap deploy. Ikuti instruksi berikut secara SEQUENTIAL dan LENGKAP. Jangan skip satupun task.

## INSTRUKSI UTAMA

1. **Baca file `.github/copilot-instructions.md`** untuk memahami standar coding, tech stack, dan aturan yang WAJIB diikuti.
2. **Baca file `docs/skill.md`** untuk memahami detail teknologi yang digunakan.
3. **Baca file `docs/flow.md`** untuk memahami alur aplikasi secara lengkap.
4. **Eksekusi setiap Epic secara berurutan** dari `docs/epics/epic-01-project-setup.md` hingga `docs/epics/epic-07-finalization-deployment.md`.
5. Di setiap Epic, kerjakan **Story → Task → Subtask** secara berurutan. JANGAN SKIP.
6. Setelah setiap Task selesai, jalankan `npm run build` untuk validasi. Jika ada error, perbaiki sebelum lanjut ke task berikutnya.
7. Gunakan `manage_todo_list` untuk tracking progress setiap epic/story.

## URUTAN EKSEKUSI

### Phase 1: Foundation (Epic 01)
- Baca `docs/epics/epic-01-project-setup.md`
- Scaffold project Vue 3 + Vite + TypeScript
- Install semua dependencies (production + dev)
- Setup Tailwind CSS
- Buat folder structure lengkap
- Setup environment variables
- Konfigurasi Firebase
- Setup main.ts, App.vue
- Validasi: `npm run build` harus pass

### Phase 2: Authentication (Epic 02)
- Baca `docs/epics/epic-02-authentication.md`
- Buat TypeScript types untuk Auth
- Buat Auth Store (Pinia)
- Buat Firebase error handler utility
- Buat AuthLayout.vue
- Buat BaseInput.vue & BaseButton.vue (reusable UI)
- Buat RegisterPage.vue dengan VeeValidate + Yup
- Buat LoginPage.vue dengan VeeValidate + Yup
- Setup Router dengan auth guard
- Init auth listener di App.vue
- Validasi: `npm run build` harus pass

### Phase 3: Master Project Firebase (Epic 03)
- Baca `docs/epics/epic-03-master-project.md`
- Buat TypeScript types untuk Project
- Buat Project Store (Pinia) dengan CRUD actions
- Buat komponen UI: BaseModal, BaseCard, BaseTable, BaseConfirmDialog, BaseTextarea, BaseSelect
- Buat ProjectPage.vue dengan tabel dan aksi CRUD
- Buat ProjectFormModal.vue dengan form validasi
- Update router
- Validasi: `npm run build` harus pass

### Phase 4: Pengguna FCM (Epic 04)
- Baca `docs/epics/epic-04-pengguna-fcm.md`
- Buat TypeScript types untuk Pengguna
- Buat Pengguna Store (Pinia) dengan CRUD actions
- Buat PenggunaPage.vue dengan tabel, filter, dan aksi CRUD
- Buat PenggunaFormModal.vue dengan dropdown project
- Buat helper functions (truncate, clipboard, format)
- Update router
- Validasi: `npm run build` harus pass

### Phase 5: Transaksi FCM (Epic 05)
- Baca `docs/epics/epic-05-transaksi-fcm.md`
- Buat TypeScript types untuk Transaksi
- Buat composable useFCM (Axios ke FCM API)
- Buat Transaksi Store (Pinia) dengan send & history
- Buat TransaksiPage.vue dengan tabel riwayat
- Buat SendNotificationModal.vue dengan dynamic key-value input
- Buat TransaksiDetailModal.vue
- Buat KeyValueInput.vue component
- Update router
- Validasi: `npm run build` harus pass

### Phase 6: Layout & Dashboard (Epic 06)
- Baca `docs/epics/epic-06-ui-layout.md`
- Buat DefaultLayout.vue (Navbar + Sidebar + Content)
- Buat AppNavbar.vue
- Buat AppSidebar.vue dengan navigation items
- Buat DashboardPage.vue dengan stats cards dan recent transactions
- Buat StatCard.vue, PageHeader.vue, BaseEmptyState.vue, BaseSkeleton.vue
- Update semua halaman untuk menggunakan DefaultLayout
- Pastikan responsive di semua viewport
- Validasi: `npm run build` harus pass

### Phase 7: Finalization (Epic 07)
- Baca `docs/epics/epic-07-finalization-deployment.md`
- Buat Firestore security rules
- Setup Firebase Hosting configuration
- Review semua error handling
- Polish UI consistency
- Buat README.md lengkap
- Final build validation
- Cleanup (hapus console.log, TODO, unused files)
- Validasi akhir: `npm run build` harus pass

## ATURAN WAJIB
- Gunakan **Composition API** dengan `<script setup lang="ts">` di SEMUA komponen
- Gunakan **TypeScript** di SEMUA file
- Gunakan **Tailwind CSS** utility classes, JANGAN buat custom CSS
- JANGAN gunakan Options API
- JANGAN hardcode Firebase config — gunakan environment variables
- JANGAN simpan secret keys di client code
- JANGAN buat fitur dark mode
- JANGAN gunakan SSR — ini SPA murni
- Semua teks UI dalam **Bahasa Indonesia**
- Warna primer: **indigo-600**, danger: **red-600**, success: **green-600**
- Setiap dokumen Firestore HARUS punya: `createdAt`, `updatedAt`, `createdBy`

## SETELAH SEMUA SELESAI
1. Jalankan `npm run build` — HARUS pass tanpa error
2. Jalankan `npm run dev` — test semua halaman dan flow
3. Konfirmasi semua rute bisa diakses
4. Konfirmasi semua CRUD berfungsi
5. Laporkan summary pekerjaan yang sudah dilakukan
```

---

## Catatan Penggunaan

### Cara Pakai
1. Buka project di VS Code / IDE dengan AI Agent
2. Pastikan semua file docs sudah ada (copilot-instructions.md, skill.md, flow.md, semua epic files)
3. Copy-paste prompt di atas ke chat AI Agent
4. Biarkan agent bekerja secara auto-run
5. Monitor progress via todo list

### Tips
- Jika agent berhenti di tengah jalan, kirim pesan: **"Lanjutkan dari task terakhir yang belum selesai"**
- Jika ada error build, kirim: **"Ada error build, perbaiki lalu lanjutkan"**
- Jika ingin review, kirim: **"Tunjukkan progress saat ini dan apa yang sudah/belum dikerjakan"**
- Untuk deploy, pastikan:
  - Firebase CLI terinstall (`npm install -g firebase-tools`)
  - Sudah login (`firebase login`)
  - Project Firebase sudah dibuat di console.firebase.google.com
  - Auth dan Firestore sudah di-enable di Firebase Console

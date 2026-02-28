# Epic 03 — Master Project Firebase (CRUD)

## Overview
Implementasi fitur Master Project Firebase — halaman untuk mengelola konfigurasi project Firebase yang akan digunakan untuk mengirim FCM. User bisa memiliki lebih dari satu project Firebase.

---

## Story 3.1: TypeScript Types untuk Project

### Task 3.1.1: Buat interface Project
**Subtasks:**
1. Buat `src/types/project.ts`:
   ```ts
   import { Timestamp } from 'firebase/firestore'

   export interface FirebaseProjectConfig {
     apiKey: string
     authDomain: string
     projectId: string
     storageBucket: string
     messagingSenderId: string
     appId: string
   }

   export interface FirebaseProject {
     id: string
     projectName: string
     firebaseConfig: FirebaseProjectConfig
     serverKey: string
     description: string
     isActive: boolean
     createdAt: Timestamp | null
     updatedAt: Timestamp | null
     createdBy: string
   }

   export interface FirebaseProjectForm {
     projectName: string
     description: string
     apiKey: string
     authDomain: string
     projectId: string
     storageBucket: string
     messagingSenderId: string
     appId: string
     serverKey: string
   }
   ```

---

## Story 3.2: Project Store (Pinia)

### Task 3.2.1: Buat useProjectStore
**Subtasks:**
1. Buat `src/stores/projectStore.ts`:
   - State: `projects: FirebaseProject[]`, `selectedProject: FirebaseProject | null`, `isLoading: boolean`, `error: string | null`
   - Getters:
     - `projectList` — return sorted projects by name
     - `projectCount` — return jumlah projects
     - `activeProjects` — return projects yang isActive = true
     - `projectOptions` — return array `{ label, value }` untuk dropdown
   - Actions:
     - `fetchProjects()` — getDocs dari Firestore, filter by createdBy == uid
     - `addProject(form: FirebaseProjectForm)` — addDoc ke Firestore
     - `updateProject(id: string, form: FirebaseProjectForm)` — updateDoc
     - `deleteProject(id: string)` — deleteDoc (cek dependency dulu)
     - `getProjectById(id: string)` — getDoc single project
     - `toggleProjectStatus(id: string)` — toggle isActive
2. Semua actions harus:
   - Set `isLoading = true` sebelum operasi
   - Handle error dengan try/catch
   - Set `isLoading = false` di finally
   - Gunakan `serverTimestamp()` untuk createdAt/updatedAt

---

## Story 3.3: Komponen UI Tambahan

### Task 3.3.1: Buat BaseModal.vue
**Subtasks:**
1. Buat `src/components/ui/BaseModal.vue`:
   - Props: `isOpen` (boolean), `title` (string), `size` ('sm' | 'md' | 'lg' | 'xl')
   - Emit: `close`
   - Overlay: `bg-black/50 fixed inset-0 z-50`
   - Content: centered card dengan `max-w-{size}`, padding, rounded
   - Header: title + close button (XMarkIcon)
   - Body: slot default
   - Footer: slot `footer` (opsional)
   - Close on overlay click
   - Close on Escape key
   - Transition animation (fade + scale)

### Task 3.3.2: Buat BaseCard.vue
**Subtasks:**
1. Buat `src/components/ui/BaseCard.vue`:
   - Props: `title` (string, opsional), `padding` (boolean, default true)
   - Slots: `header`, `default`, `footer`
   - Styling: `bg-white rounded-xl shadow-sm border border-gray-200`
   - Header section dengan border-bottom jika ada title/header slot

### Task 3.3.3: Buat BaseTable.vue
**Subtasks:**
1. Buat `src/components/ui/BaseTable.vue`:
   - Props: `columns: { key: string, label: string, width?: string }[]`, `data: any[]`, `loading: boolean`, `emptyMessage: string`
   - Slots: `cell-{key}` untuk custom cell rendering, `actions` untuk kolom aksi
   - Responsive: horizontal scroll di mobile
   - Loading state: skeleton atau spinner
   - Empty state: icon + message
   - Styling: Tailwind table classes dengan striped rows

### Task 3.3.4: Buat BaseConfirmDialog.vue
**Subtasks:**
1. Buat `src/components/ui/BaseConfirmDialog.vue`:
   - Props: `isOpen`, `title`, `message`, `confirmText`, `cancelText`, `variant` ('danger' | 'warning')
   - Emit: `confirm`, `cancel`
   - Icon: ExclamationTriangleIcon (warning/danger)
   - Dua tombol: Cancel (secondary) dan Confirm (danger/primary)

### Task 3.3.5: Buat BaseTextarea.vue
**Subtasks:**
1. Buat `src/components/ui/BaseTextarea.vue`:
   - Props: `modelValue`, `label`, `placeholder`, `error`, `disabled`, `rows` (default 3)
   - Emit: `update:modelValue`
   - Sama seperti BaseInput tapi menggunakan `<textarea>`

### Task 3.3.6: Buat BaseSelect.vue
**Subtasks:**
1. Buat `src/components/ui/BaseSelect.vue`:
   - Props: `modelValue`, `label`, `options: { label: string, value: string }[]`, `placeholder`, `error`, `disabled`
   - Emit: `update:modelValue`
   - Native `<select>` element dengan Tailwind styling
   - Default option: placeholder text (disabled)

---

## Story 3.4: Halaman Master Project

### Task 3.4.1: Buat ProjectPage.vue
**Subtasks:**
1. Buat `src/pages/ProjectPage.vue`:
   - Gunakan `DefaultLayout` (dibuat di Epic 06, untuk sementara buat simple wrapper).
   - Header section:
     - Title: "Master Project Firebase"
     - Subtitle: "Kelola konfigurasi project Firebase Anda"
     - Tombol "+ Tambah Project" (primary button, PlusIcon)
   - Content section:
     - Gunakan BaseTable atau custom table
     - Kolom: No, Nama Project, Project ID, Deskripsi, Status, Aksi
     - Aksi per row: Edit (PencilIcon), Hapus (TrashIcon), Toggle Status
   - Loading state saat data dimuat
   - Empty state jika belum ada project
2. Di `onMounted()`, panggil `projectStore.fetchProjects()`.
3. Tombol "Tambah" membuka modal form.
4. Tombol "Edit" membuka modal form dengan data yang sudah terisi.
5. Tombol "Hapus" membuka confirm dialog.

### Task 3.4.2: Buat ProjectFormModal.vue
**Subtasks:**
1. Buat `src/components/project/ProjectFormModal.vue`:
   - Props: `isOpen`, `project` (FirebaseProject | null — null untuk create, object untuk edit)
   - Emit: `close`, `saved`
   - Gunakan BaseModal sebagai wrapper.
   - Form fields menggunakan BaseInput/BaseTextarea:
     - Nama Project (required)
     - Deskripsi (opsional)
     - API Key (required)
     - Auth Domain (required)
     - Project ID (required)
     - Storage Bucket (required)
     - Messaging Sender ID (required)
     - App ID (required)
     - Server Key (textarea, required — untuk FCM API)
   - Validasi menggunakan VeeValidate + Yup
   - Submit handler:
     - Jika mode create: `projectStore.addProject(form)`
     - Jika mode edit: `projectStore.updateProject(id, form)`
     - Emit `saved` setelah berhasil
     - Toast success
   - Tombol: "Batal" (secondary) dan "Simpan" (primary, loading state)

---

## Story 3.5: Router Update

### Task 3.5.1: Tambahkan route project
**Subtasks:**
1. Update `src/router/index.ts`:
   ```ts
   {
     path: '/projects',
     name: 'Projects',
     component: () => import('@/pages/ProjectPage.vue'),
     meta: { requiresAuth: true, title: 'Master Project' },
   },
   ```

---

## Story 3.6: Validasi CRUD Project

### Task 3.6.1: Validasi flow
**Subtasks:**
1. Jalankan `npm run build` — pastikan tidak ada error.
2. Testing manual:
   - Tambah project baru → data masuk Firestore
   - Edit project → data terupdate
   - Hapus project → data terhapus (cek dependency)
   - Toggle status → isActive berubah
   - Tabel menampilkan data dengan benar
   - Modal buka/tutup smooth
   - Validasi form bekerja
   - Toast notifications muncul

---

## Definition of Done (Epic 03)
- [ ] CRUD Master Project Firebase berfungsi
- [ ] Form dengan validasi lengkap
- [ ] Modal create/edit bekerja
- [ ] Confirm dialog untuk delete
- [ ] Tabel dengan loading & empty state
- [ ] Data tersimpan di Firestore dengan benar
- [ ] Komponen UI reusable terbuat (Modal, Card, Table, dll.)
- [ ] `npm run build` pass tanpa error

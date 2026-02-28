# Epic 04 — Pengguna FCM (CRUD)

## Overview
Implementasi fitur Pengguna FCM — halaman untuk mengelola data pengguna yang memiliki token FCM. Setiap pengguna terkait dengan satu project Firebase dari Master Project.

---

## Story 4.1: TypeScript Types untuk Pengguna FCM

### Task 4.1.1: Buat interface Pengguna
**Subtasks:**
1. Buat `src/types/pengguna.ts`:
   ```ts
   import { Timestamp } from 'firebase/firestore'

   export interface FcmUser {
     id: string
     projectId: string
     projectName: string  // denormalized
     userName: string
     fcmToken: string
     deviceInfo: string
     isActive: boolean
     createdAt: Timestamp | null
     updatedAt: Timestamp | null
     createdBy: string
   }

   export interface FcmUserForm {
     projectId: string
     userName: string
     fcmToken: string
     deviceInfo: string
   }
   ```

---

## Story 4.2: Pengguna Store (Pinia)

### Task 4.2.1: Buat usePenggunaStore
**Subtasks:**
1. Buat `src/stores/penggunaStore.ts`:
   - State: `penggunaList: FcmUser[]`, `selectedPengguna: FcmUser | null`, `isLoading: boolean`, `error: string | null`
   - Getters:
     - `allPengguna` — return sorted list by userName
     - `penggunaCount` — return total count
     - `activePengguna` — return hanya yang isActive = true
     - `penggunaByProject(projectId)` — return filtered by project
     - `penggunaOptions` — return `{ label, value }[]` untuk dropdown
   - Actions:
     - `fetchPengguna()` — getDocs dari `fcm_users`, filter by createdBy == uid
     - `addPengguna(form: FcmUserForm)` — addDoc ke Firestore
       - Resolve `projectName` dari projectStore sebelum save
       - Set `isActive: true` default
     - `updatePengguna(id: string, form: FcmUserForm)` — updateDoc
       - Update `projectName` jika `projectId` berubah
     - `deletePengguna(id: string)` — deleteDoc
       - Cek apakah ada transaksi terkait (opsional warning)
     - `togglePenggunaStatus(id: string)` — toggle isActive
     - `getPenggunaById(id: string)` — getDoc single
     - `getPenggunaByProject(projectId: string)` — query filtered
2. Semua actions gunakan `serverTimestamp()`, `try/catch`, dan `isLoading`.

---

## Story 4.3: Halaman Pengguna FCM

### Task 4.3.1: Buat PenggunaPage.vue
**Subtasks:**
1. Buat `src/pages/PenggunaPage.vue`:
   - Header section:
     - Title: "Pengguna FCM"
     - Subtitle: "Kelola data pengguna dan token FCM"
     - Tombol "+ Tambah Pengguna" (primary)
   - Filter section (opsional tapi recommended):
     - Dropdown filter by Project
     - Search input by nama pengguna
   - Content section:
     - Tabel dengan kolom: No, Nama, Project, Token FCM (truncated 20 char + "..."), Device Info, Status (badge), Aksi
     - Aksi per row:
       - Edit (PencilIcon)
       - Hapus (TrashIcon)
       - Toggle Status (switch/toggle)
       - Copy Token (ClipboardIcon) — copy full token ke clipboard
   - Loading state
   - Empty state: "Belum ada pengguna FCM. Tambahkan pengguna pertama Anda."
2. Di `onMounted()`:
   - `penggunaStore.fetchPengguna()`
   - `projectStore.fetchProjects()` (untuk dropdown filter & form)
3. Tombol "Tambah" → membuka PenggunaFormModal
4. Tombol "Edit" → membuka PenggunaFormModal dengan data
5. Tombol "Hapus" → membuka BaseConfirmDialog

### Task 4.3.2: Buat PenggunaFormModal.vue
**Subtasks:**
1. Buat `src/components/pengguna/PenggunaFormModal.vue`:
   - Props: `isOpen`, `pengguna` (FcmUser | null)
   - Emit: `close`, `saved`
   - Form fields:
     - Pilih Project (BaseSelect, options dari projectStore.projectOptions, required)
     - Nama Pengguna (BaseInput, required)
     - Token FCM (BaseTextarea, rows=4, required)
     - Info Device (BaseInput, opsional, placeholder: "Android, iOS, Web, dll.")
   - Validasi VeeValidate + Yup:
     - projectId: `string().required('Project wajib dipilih')`
     - userName: `string().required('Nama pengguna wajib diisi')`
     - fcmToken: `string().required('Token FCM wajib diisi').min(20, 'Token FCM tidak valid')`
     - deviceInfo: `string()` (opsional)
   - Mode Create: Form kosong, title "Tambah Pengguna FCM"
   - Mode Edit: Form pre-filled, title "Edit Pengguna FCM"
   - Submit handler:
     - Mode create: `penggunaStore.addPengguna(form)` → toast success
     - Mode edit: `penggunaStore.updatePengguna(id, form)` → toast success
     - Emit `saved` → tutup modal + refresh list

### Task 4.3.3: Buat PenggunaCard.vue (opsional, untuk mobile view)
**Subtasks:**
1. Buat `src/components/pengguna/PenggunaCard.vue`:
   - Props: `pengguna: FcmUser`
   - Emit: `edit`, `delete`, `toggle`
   - Card layout untuk tampilan mobile
   - Tampilkan: nama, project badge, token (truncated), status badge, action buttons
   - Responsive: tampil di mobile, hidden di desktop (tabel yang tampil)

---

## Story 4.4: Utilitas Token FCM

### Task 4.4.1: Buat helper functions
**Subtasks:**
1. Buat `src/utils/helpers.ts` (atau tambahkan ke existing):
   ```ts
   // Truncate string
   export function truncateString(str: string, maxLength: number = 20): string {
     if (str.length <= maxLength) return str
     return str.substring(0, maxLength) + '...'
   }

   // Copy to clipboard
   export async function copyToClipboard(text: string): Promise<boolean> {
     try {
       await navigator.clipboard.writeText(text)
       return true
     } catch {
       return false
     }
   }

   // Format timestamp
   export function formatTimestamp(timestamp: any): string {
     if (!timestamp) return '-'
     const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
     return new Intl.DateTimeFormat('id-ID', {
       dateStyle: 'medium',
       timeStyle: 'short',
     }).format(date)
   }
   ```

---

## Story 4.5: Router Update

### Task 4.5.1: Tambahkan route pengguna
**Subtasks:**
1. Update `src/router/index.ts`:
   ```ts
   {
     path: '/pengguna',
     name: 'Pengguna',
     component: () => import('@/pages/PenggunaPage.vue'),
     meta: { requiresAuth: true, title: 'Pengguna FCM' },
   },
   ```

---

## Story 4.6: Validasi CRUD Pengguna

### Task 4.6.1: Validasi flow
**Subtasks:**
1. Jalankan `npm run build` — pastikan tidak ada error.
2. Testing manual:
   - Tambah pengguna baru dengan memilih project → data masuk Firestore
   - Edit pengguna → data terupdate
   - Hapus pengguna → data terhapus
   - Toggle status → isActive berubah + badge update
   - Copy token → clipboard terisi
   - Filter by project berfungsi (jika diimplementasi)
   - Search by nama berfungsi (jika diimplementasi)
   - Form validasi bekerja (required fields, min length token)
   - Dropdown project menampilkan data dari Master Project

---

## Definition of Done (Epic 04)
- [ ] CRUD Pengguna FCM berfungsi
- [ ] Dropdown project terintegrasi dengan Master Project
- [ ] Token FCM ditampilkan truncated dengan opsi copy
- [ ] Toggle status aktif/nonaktif berfungsi
- [ ] Form validasi lengkap
- [ ] Data tersimpan di Firestore dengan field denormalized (projectName)
- [ ] Tabel responsif dengan loading & empty state
- [ ] `npm run build` pass tanpa error

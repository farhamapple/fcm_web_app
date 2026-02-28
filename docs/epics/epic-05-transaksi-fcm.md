# Epic 05 — Transaksi FCM (Send & History)

## Overview
Implementasi fitur Transaksi FCM — fitur utama aplikasi untuk mengirim push notification ke token FCM yang terdaftar, serta melihat riwayat pengiriman.

---

## Story 5.1: TypeScript Types untuk Transaksi

### Task 5.1.1: Buat interface Transaksi
**Subtasks:**
1. Buat `src/types/transaksi.ts`:
   ```ts
   import { Timestamp } from 'firebase/firestore'

   export interface FcmTransaction {
     id: string
     userId: string
     userName: string          // denormalized
     projectId: string
     projectName: string       // denormalized
     fcmToken: string
     title: string
     body: string
     data: Record<string, string>  // custom key-value pairs
     imageUrl: string
     status: 'success' | 'failed'
     response: string          // raw response JSON string
     errorMessage: string
     sentAt: Timestamp | null
     createdBy: string
     createdAt: Timestamp | null
     updatedAt: Timestamp | null
   }

   export interface SendNotificationForm {
     projectId: string
     userId: string
     title: string
     body: string
     imageUrl: string
     data: { key: string; value: string }[]
   }

   export interface FcmPayload {
     to: string
     notification: {
       title: string
       body: string
       image?: string
     }
     data?: Record<string, string>
   }

   export interface TransactionFilter {
     projectId: string
     status: string
     dateFrom: string
     dateTo: string
   }
   ```

---

## Story 5.2: FCM Service (Axios)

### Task 5.2.1: Buat composable useFCM
**Subtasks:**
1. Buat `src/composables/useFCM.ts`:
   ```ts
   import axios from 'axios'
   import type { FcmPayload } from '@/types/transaksi'

   const FCM_LEGACY_URL = 'https://fcm.googleapis.com/fcm/send'

   export function useFCM() {
     const sendNotification = async (
       serverKey: string,
       payload: FcmPayload
     ): Promise<{ success: boolean; response: any; error?: string }> => {
       try {
         const response = await axios.post(FCM_LEGACY_URL, payload, {
           headers: {
             'Authorization': `key=${serverKey}`,
             'Content-Type': 'application/json',
           },
         })

         // FCM returns 200 even for some failures
         // Check response for actual delivery status
         const data = response.data
         if (data.success === 1) {
           return { success: true, response: data }
         } else if (data.failure === 1) {
           return {
             success: false,
             response: data,
             error: data.results?.[0]?.error || 'Unknown FCM error',
           }
         }

         return { success: true, response: data }
       } catch (error: any) {
         return {
           success: false,
           response: null,
           error: error.response?.data?.error || error.message || 'Request failed',
         }
       }
     }

     return { sendNotification }
   }
   ```

---

## Story 5.3: Transaksi Store (Pinia)

### Task 5.3.1: Buat useTransaksiStore
**Subtasks:**
1. Buat `src/stores/transaksiStore.ts`:
   - State: `transaksiList: FcmTransaction[]`, `selectedTransaksi: FcmTransaction | null`, `isLoading: boolean`, `isSending: boolean`, `error: string | null`
   - Getters:
     - `allTransaksi` — return sorted by sentAt desc
     - `transaksiCount` — return total count
     - `successCount` — return jumlah status: 'success'
     - `failedCount` — return jumlah status: 'failed'
     - `recentTransaksi` — return 5 transaksi terakhir
   - Actions:
     - `fetchTransaksi()` — getDocs dari `fcm_transactions`, filter by createdBy, orderBy sentAt desc
     - `sendNotification(form: SendNotificationForm)`:
       1. Set `isSending = true`
       2. Resolve project data (get serverKey) dari projectStore
       3. Resolve user data (get fcmToken, userName) dari penggunaStore
       4. Build FCM payload
       5. Call `useFCM().sendNotification(serverKey, payload)`
       6. Save transaction to Firestore:
          ```ts
          addDoc('fcm_transactions', {
            userId: form.userId,
            userName: resolvedUser.userName,
            projectId: form.projectId,
            projectName: resolvedProject.projectName,
            fcmToken: resolvedUser.fcmToken,
            title: form.title,
            body: form.body,
            data: convertedData,
            imageUrl: form.imageUrl,
            status: result.success ? 'success' : 'failed',
            response: JSON.stringify(result.response),
            errorMessage: result.error || '',
            sentAt: serverTimestamp(),
            createdBy: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
          ```
       7. Return result
       8. Set `isSending = false` di finally
     - `getTransaksiById(id: string)` — getDoc single
     - `deleteTransaksi(id: string)` — deleteDoc (opsional, untuk admin)
     - `resendNotification(transaksi: FcmTransaction)` — pre-fill form dari transaksi sebelumnya

---

## Story 5.4: Halaman Transaksi FCM

### Task 5.4.1: Buat TransaksiPage.vue
**Subtasks:**
1. Buat `src/pages/TransaksiPage.vue`:
   - Header section:
     - Title: "Transaksi FCM"
     - Subtitle: "Kirim dan kelola push notification"
     - Tombol "+ Kirim Notifikasi" (primary, PaperAirplaneIcon)
   - Stats cards (opsional):
     - Total Transaksi
     - Berhasil (green badge)
     - Gagal (red badge)
   - Filter section (opsional):
     - Filter by Project (dropdown)
     - Filter by Status (dropdown: Semua, Berhasil, Gagal)
   - Content: Tabel riwayat transaksi
     - Kolom: No, Tanggal, Project, Pengguna, Judul, Status (badge), Aksi
     - Status badge: hijau untuk success, merah untuk failed
     - Aksi:
       - Detail (EyeIcon) — buka modal detail
       - Kirim Ulang (ArrowPathIcon) — pre-fill form dan buka modal kirim
   - Loading state
   - Empty state: "Belum ada transaksi. Kirim notifikasi pertama Anda."
2. Di `onMounted()`:
   - `transaksiStore.fetchTransaksi()`
   - `projectStore.fetchProjects()` (untuk filter & form)
   - `penggunaStore.fetchPengguna()` (untuk form)

### Task 5.4.2: Buat SendNotificationModal.vue
**Subtasks:**
1. Buat `src/components/transaksi/SendNotificationModal.vue`:
   - Props: `isOpen`, `prefillData` (SendNotificationForm | null — untuk resend)
   - Emit: `close`, `sent`
   - Form fields:
     - Pilih Project (BaseSelect, required)
     - Pilih Pengguna (BaseSelect, filtered by project yang dipilih, required)
       - Saat project berubah, reset pengguna dan load ulang options
       - Hanya tampilkan pengguna aktif
     - Judul Notifikasi (BaseInput, required)
     - Isi Notifikasi (BaseTextarea, required)
     - Image URL (BaseInput, opsional, placeholder: "https://example.com/image.png")
     - Custom Data (dynamic key-value pairs):
       - Tombol "+ Tambah Data"
       - Setiap row: Input Key + Input Value + Tombol Hapus (TrashIcon)
       - Bisa tambah/hapus dynamic rows
   - Validasi VeeValidate + Yup:
     - projectId: required
     - userId: required
     - title: required, max 100 char
     - body: required, max 500 char
     - imageUrl: url format jika diisi
   - Submit handler:
     - Call `transaksiStore.sendNotification(form)`
     - Show loading state di tombol "Kirim" (spinner + "Mengirim...")
     - Jika berhasil: toast success + emit `sent` + tutup modal
     - Jika gagal: toast error (tampilkan error message)
   - Tombol: "Batal" (secondary) dan "Kirim Notifikasi" (primary, PaperAirplaneIcon)

### Task 5.4.3: Buat TransaksiDetailModal.vue
**Subtasks:**
1. Buat `src/components/transaksi/TransaksiDetailModal.vue`:
   - Props: `isOpen`, `transaksi` (FcmTransaction | null)
   - Emit: `close`, `resend`
   - Modal dengan informasi lengkap:
     - **Section Info Pengiriman**:
       - Project: nama project
       - Pengguna: nama pengguna
       - Token FCM: full token (dengan tombol copy)
     - **Section Konten Notifikasi**:
       - Judul
       - Isi/Body
       - Image URL (jika ada, tampilkan preview)
       - Custom Data (key-value list)
     - **Section Status**:
       - Status: badge (success/failed)
       - Response: formatted JSON (code block)
       - Error Message: jika failed
       - Waktu Kirim: formatted timestamp
   - Tombol "Kirim Ulang" → emit `resend` dengan data transaksi

---

## Story 5.5: Dynamic Key-Value Input Component

### Task 5.5.1: Buat KeyValueInput.vue
**Subtasks:**
1. Buat `src/components/ui/KeyValueInput.vue`:
   - Props: `modelValue: { key: string; value: string }[]`, `label`
   - Emit: `update:modelValue`
   - Tampilkan list of key-value rows
   - Setiap row: 2 input (key + value) + tombol hapus
   - Tombol "+ Tambah" di bawah list
   - Jika list kosong, tampilkan teks "Tidak ada custom data"
   - Reactive: update parent via v-model

---

## Story 5.6: Router Update

### Task 5.6.1: Tambahkan route transaksi
**Subtasks:**
1. Update `src/router/index.ts`:
   ```ts
   {
     path: '/transaksi',
     name: 'Transaksi',
     component: () => import('@/pages/TransaksiPage.vue'),
     meta: { requiresAuth: true, title: 'Transaksi FCM' },
   },
   ```

---

## Story 5.7: Validasi Transaksi Flow

### Task 5.7.1: Validasi flow lengkap
**Subtasks:**
1. Jalankan `npm run build` — pastikan tidak ada error.
2. Testing manual flow kirim:
   - Pilih project → dropdown pengguna ter-filter
   - Isi form notifikasi → klik Kirim
   - Loading state muncul saat mengirim
   - Success: toast success, record tersimpan, status "success"
   - Failed: toast error, record tersimpan, status "failed"
3. Testing manual riwayat:
   - Daftar transaksi muncul, sorted by terbaru
   - Badge status warna benar (hijau/merah)
   - Detail modal menampilkan info lengkap
   - Kirim Ulang pre-fill form dengan benar
4. Testing custom data:
   - Tambah key-value pairs
   - Hapus key-value pairs
   - Data tersimpan di Firestore dengan benar

---

## Definition of Done (Epic 05)
- [ ] Kirim notifikasi ke FCM API berfungsi
- [ ] Riwayat transaksi tersimpan di Firestore
- [ ] Form kirim dengan validasi lengkap
- [ ] Dynamic key-value input untuk custom data
- [ ] Dropdown pengguna ter-filter by project
- [ ] Detail transaksi lengkap dalam modal
- [ ] Kirim ulang (resend) berfungsi
- [ ] Status badge (success/failed) tampil benar
- [ ] Loading state saat mengirim
- [ ] `npm run build` pass tanpa error

# Application Flow — FCM Web App

## Overview
Dokumen ini menjelaskan alur lengkap aplikasi FCM Web App dari sisi pengguna (user flow) dan sistem (system flow).

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FCM Web App (SPA)                     │
│                  Vue 3 + Tailwind CSS                    │
├─────────────────────────────────────────────────────────┤
│  Pages: Login | Register | Dashboard | Projects |       │
│         Pengguna | Transaksi                            │
├─────────────────────────────────────────────────────────┤
│  State: Pinia Stores (Auth, Project, Pengguna, Trans.)  │
├─────────────────────────────────────────────────────────┤
│  Services: Firebase Auth | Firestore | Axios (FCM API)  │
└──────────┬──────────────┬───────────────┬───────────────┘
           │              │               │
    ┌──────▼──────┐ ┌─────▼─────┐  ┌──────▼──────┐
    │  Firebase   │ │ Firestore │  │  FCM HTTP   │
    │    Auth     │ │  Database │  │   API v1    │
    └─────────────┘ └───────────┘  └─────────────┘
```

---

## 2. User Flow — Authentication

### 2a. Register Flow
```
[User] → Buka /register
      → Isi form (Nama, Email, Password, Confirm Password)
      → Klik "Daftar"
      → [System] Validasi form (VeeValidate + Yup)
         ├─ ❌ Validasi gagal → Tampilkan error di form
         └─ ✅ Validasi berhasil
            → Firebase Auth: createUserWithEmailAndPassword()
            → Firebase Auth: updateProfile({ displayName })
               ├─ ❌ Gagal (email exists, weak password) → Toast error
               └─ ✅ Berhasil
                  → Redirect ke /dashboard
                  → Toast success: "Selamat datang!"
```

### 2b. Login Flow
```
[User] → Buka /login
      → Isi form (Email, Password)
      → Klik "Masuk"
      → [System] Validasi form
         ├─ ❌ Validasi gagal → Tampilkan error di form
         └─ ✅ Validasi berhasil
            → Firebase Auth: signInWithEmailAndPassword()
               ├─ ❌ Gagal (wrong password, user not found) → Toast error
               └─ ✅ Berhasil
                  → Set auth state di Pinia store
                  → Redirect ke /dashboard
                  → Toast success: "Login berhasil!"
```

### 2c. Logout Flow
```
[User] → Klik tombol "Logout" di Navbar
      → [System] Firebase Auth: signOut()
      → Clear auth state di Pinia store
      → Redirect ke /login
      → Toast info: "Anda telah logout"
```

### 2d. Auth State Persistence
```
[App Start] → main.ts
           → onAuthStateChanged() listener
              ├─ User exists → Set auth state, allow access
              └─ No user → Redirect ke /login (jika protected route)
```

---

## 3. User Flow — Master Project Firebase

### 3a. Lihat Daftar Project
```
[User] → Navigasi ke /projects
      → [System] Firestore: getDocs(query(collection('firebase_projects'), where('createdBy', '==', uid)))
      → Tampilkan tabel/card list dengan kolom:
         | No | Nama Project | Project ID | Status | Aksi |
      → Jika kosong: tampilkan empty state "Belum ada project"
```

### 3b. Tambah Project Baru
```
[User] → Klik tombol "+ Tambah Project"
      → Modal/Form muncul dengan field:
         - Nama Project (text)
         - API Key (text)
         - Auth Domain (text)
         - Project ID (text)
         - Storage Bucket (text)
         - Messaging Sender ID (text)
         - App ID (text)
         - Server Key / FCM Credentials (textarea, opsional)
      → Isi form → Klik "Simpan"
      → [System] Validasi form
         ├─ ❌ Gagal → Error message di field
         └─ ✅ Berhasil
            → Firestore: addDoc('firebase_projects', { ...data, createdBy: uid, createdAt, updatedAt })
               ├─ ❌ Gagal → Toast error
               └─ ✅ Berhasil
                  → Refresh list
                  → Tutup modal
                  → Toast success: "Project berhasil ditambahkan"
```

### 3c. Edit Project
```
[User] → Klik tombol "Edit" di row project
      → Modal/Form muncul dengan data yang sudah terisi
      → Edit data → Klik "Update"
      → [System] Firestore: updateDoc('firebase_projects/{id}', { ...data, updatedAt })
         ├─ ❌ Gagal → Toast error
         └─ ✅ Berhasil
            → Refresh list
            → Toast success: "Project berhasil diupdate"
```

### 3d. Hapus Project
```
[User] → Klik tombol "Hapus" di row project
      → Muncul dialog konfirmasi "Yakin ingin menghapus?"
      → Klik "Ya, Hapus"
      → [System] Cek apakah ada pengguna FCM yang menggunakan project ini
         ├─ Ada pengguna → Toast warning: "Tidak bisa dihapus, masih ada pengguna terkait"
         └─ Tidak ada
            → Firestore: deleteDoc('firebase_projects/{id}')
               ├─ ❌ Gagal → Toast error
               └─ ✅ Berhasil
                  → Refresh list
                  → Toast success: "Project berhasil dihapus"
```

---

## 4. User Flow — Pengguna FCM

### 4a. Lihat Daftar Pengguna
```
[User] → Navigasi ke /pengguna
      → [System] Firestore: getDocs(query(collection('fcm_users'), where('createdBy', '==', uid)))
      → Tampilkan tabel dengan kolom:
         | No | Nama | Project | Token FCM (truncated) | Status | Aksi |
      → Filter/search by nama atau project (opsional)
      → Jika kosong: empty state "Belum ada pengguna FCM"
```

### 4b. Tambah Pengguna FCM
```
[User] → Klik "+ Tambah Pengguna"
      → Modal/Form muncul:
         - Pilih Project (dropdown dari firebase_projects)
         - Nama Pengguna (text)
         - Token FCM (textarea)
         - Info Device (text, opsional)
      → Isi form → Klik "Simpan"
      → [System] Validasi form
         └─ ✅ Berhasil
            → Firestore: addDoc('fcm_users', {
                projectId, projectName, userName, fcmToken,
                deviceInfo, isActive: true, createdBy: uid,
                createdAt, updatedAt
              })
            → Toast success: "Pengguna berhasil ditambahkan"
```

### 4c. Edit Pengguna
```
[User] → Klik "Edit" di row pengguna
      → Modal/Form muncul dengan data terisi
      → Edit → Klik "Update"
      → [System] Firestore: updateDoc('fcm_users/{id}', { ...data, updatedAt })
      → Toast success: "Pengguna berhasil diupdate"
```

### 4d. Hapus Pengguna
```
[User] → Klik "Hapus" → Konfirmasi
      → [System] Firestore: deleteDoc('fcm_users/{id}')
      → Toast success: "Pengguna berhasil dihapus"
```

### 4e. Toggle Status Aktif/Nonaktif
```
[User] → Klik toggle status di row pengguna
      → [System] Firestore: updateDoc('fcm_users/{id}', { isActive: !current, updatedAt })
      → Toast info: "Status pengguna diubah"
```

---

## 5. User Flow — Transaksi FCM (Testing Push Notification)

### 5a. Kirim Notifikasi
```
[User] → Navigasi ke /transaksi
      → Klik "+ Kirim Notifikasi"
      → Form muncul:
         - Pilih Project (dropdown)
         - Pilih Pengguna (dropdown, filtered by project yang dipilih)
         - Judul Notifikasi (text)
         - Isi Notifikasi (textarea)
         - Image URL (text, opsional)
         - Custom Data (key-value pairs, opsional)
      → Isi form → Klik "Kirim"
      → [System]
         1. Ambil data project (serverKey/credentials) dari Firestore
         2. Ambil FCM token dari data pengguna
         3. Kirim request ke FCM API via Axios:
            POST https://fcm.googleapis.com/fcm/send
            Headers: { Authorization: 'key=SERVER_KEY', Content-Type: 'application/json' }
            Body: {
              to: FCM_TOKEN,
              notification: { title, body, image },
              data: { custom_key: custom_value }
            }
         4. Terima response dari FCM API
            ├─ ✅ Success (status 200)
            │   → Simpan ke Firestore fcm_transactions: { status: 'success', response: ... }
            │   → Toast success: "Notifikasi berhasil dikirim!"
            └─ ❌ Failed
                → Simpan ke Firestore fcm_transactions: { status: 'failed', errorMessage: ... }
                → Toast error: "Gagal mengirim notifikasi: {error}"
```

### 5b. Lihat Riwayat Transaksi
```
[User] → Navigasi ke /transaksi
      → [System] Firestore: getDocs(query(
           collection('fcm_transactions'),
           where('createdBy', '==', uid),
           orderBy('sentAt', 'desc')
         ))
      → Tampilkan tabel:
         | No | Tanggal | Project | Pengguna | Judul | Status | Aksi |
      → Status ditampilkan dengan badge: hijau (success) / merah (failed)
```

### 5c. Lihat Detail Transaksi
```
[User] → Klik "Detail" di row transaksi
      → Modal muncul dengan informasi lengkap:
         - Project Name
         - Pengguna & Token
         - Judul & Body notifikasi
         - Custom Data (jika ada)
         - Status
         - Response / Error Message
         - Waktu kirim
```

### 5d. Kirim Ulang (Resend)
```
[User] → Klik "Kirim Ulang" di row transaksi
      → [System] Ambil data transaksi sebelumnya
      → Pre-fill form kirim notifikasi
      → User bisa edit sebelum kirim
      → Proses sama seperti 5a
```

---

## 6. Navigation & Layout

### 6a. Layout Structure
```
┌──────────────────────────────────────────────────┐
│  Navbar                                          │
│  [Logo] [App Name]        [User Name] [Logout]   │
├──────────────┬───────────────────────────────────┤
│  Sidebar     │  Main Content Area                │
│              │                                   │
│  ▸ Dashboard │  ┌─────────────────────────────┐  │
│  ▸ Projects  │  │  Page Title                 │  │
│  ▸ Pengguna  │  │  ─────────────────────────  │  │
│  ▸ Transaksi │  │                             │  │
│              │  │  Content / Table / Form      │  │
│              │  │                             │  │
│              │  │                             │  │
│              │  └─────────────────────────────┘  │
└──────────────┴───────────────────────────────────┘
```

### 6b. Route Map
```
/ ──────────────→ Redirect ke /dashboard (jika login) atau /login
/login ─────────→ LoginPage.vue         (AuthLayout)
/register ──────→ RegisterPage.vue      (AuthLayout)
/dashboard ─────→ DashboardPage.vue     (DefaultLayout, requiresAuth)
/projects ──────→ ProjectPage.vue       (DefaultLayout, requiresAuth)
/pengguna ──────→ PenggunaPage.vue      (DefaultLayout, requiresAuth)
/transaksi ─────→ TransaksiPage.vue     (DefaultLayout, requiresAuth)
```

### 6c. Dashboard Content
```
Dashboard menampilkan ringkasan:
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│  📁 Projects │ │  👥 Pengguna │ │  ✅ Sukses   │ │  ❌ Gagal    │
│     3        │ │     12       │ │     45       │ │     2        │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘

+ Tabel 5 transaksi terakhir
+ Quick action buttons
```

---

## 7. Security Flow

### 7a. Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // User hanya bisa akses data miliknya sendiri
    match /firebase_projects/{docId} {
      allow read, write: if request.auth != null
                         && request.auth.uid == resource.data.createdBy;
      allow create: if request.auth != null;
    }

    match /fcm_users/{docId} {
      allow read, write: if request.auth != null
                         && request.auth.uid == resource.data.createdBy;
      allow create: if request.auth != null;
    }

    match /fcm_transactions/{docId} {
      allow read, write: if request.auth != null
                         && request.auth.uid == resource.data.createdBy;
      allow create: if request.auth != null;
    }
  }
}
```

### 7b. Client-Side Auth Guard
```
Router beforeEach:
  1. Cek apakah route butuh auth (meta.requiresAuth)
  2. Cek apakah user sudah login (auth store / onAuthStateChanged)
  3. Jika butuh auth & belum login → redirect /login
  4. Jika sudah login & akses /login atau /register → redirect /dashboard
  5. Jika tidak butuh auth → lanjut
```

---

## 8. Error Handling Flow
```
Semua operasi async:
  try {
    // operasi
    toast.success("Berhasil!")
  } catch (error) {
    console.error('Operation failed:', error)
    toast.error(getFirebaseErrorMessage(error.code))
  } finally {
    loading.value = false
  }

Firebase Error Codes → User-friendly messages:
  'auth/email-already-in-use' → "Email sudah terdaftar"
  'auth/wrong-password' → "Password salah"
  'auth/user-not-found' → "Akun tidak ditemukan"
  'auth/weak-password' → "Password terlalu lemah (min. 6 karakter)"
  'auth/invalid-email' → "Format email tidak valid"
  'permission-denied' → "Anda tidak memiliki akses"
  default → "Terjadi kesalahan, silakan coba lagi"
```

---

## 9. Data Flow Diagram

```
[User Input] → [Vue Component] → [Pinia Store Action] → [Firebase Service]
                                                              │
                                                         [Firestore DB]
                                                              │
[UI Update] ← [Vue Reactivity] ← [Pinia State Update] ← [Response/Snapshot]
```

### FCM Send Flow
```
[User fills form] → [TransaksiStore.sendNotification()]
   → [Get project serverKey from Firestore]
   → [Axios POST to FCM API]
   → [Get response]
   → [Save transaction to Firestore]
   → [Update UI + Toast notification]
```

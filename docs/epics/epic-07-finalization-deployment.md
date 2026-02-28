# Epic 07 — Finalization, Polish & Deployment

## Overview
Finalisasi aplikasi — polishing UI, error handling, Firestore security rules, Firebase Hosting setup, dan deployment.

---

## Story 7.1: Firestore Security Rules

### Task 7.1.1: Buat dan deploy security rules
**Subtasks:**
1. Buat file `firestore.rules`:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {

       // Helper function
       function isAuthenticated() {
         return request.auth != null;
       }

       function isOwner(userId) {
         return request.auth.uid == userId;
       }

       // Firebase Projects
       match /firebase_projects/{docId} {
         allow read: if isAuthenticated() && isOwner(resource.data.createdBy);
         allow create: if isAuthenticated()
                       && request.resource.data.createdBy == request.auth.uid;
         allow update: if isAuthenticated() && isOwner(resource.data.createdBy);
         allow delete: if isAuthenticated() && isOwner(resource.data.createdBy);
       }

       // FCM Users
       match /fcm_users/{docId} {
         allow read: if isAuthenticated() && isOwner(resource.data.createdBy);
         allow create: if isAuthenticated()
                       && request.resource.data.createdBy == request.auth.uid;
         allow update: if isAuthenticated() && isOwner(resource.data.createdBy);
         allow delete: if isAuthenticated() && isOwner(resource.data.createdBy);
       }

       // FCM Transactions
       match /fcm_transactions/{docId} {
         allow read: if isAuthenticated() && isOwner(resource.data.createdBy);
         allow create: if isAuthenticated()
                       && request.resource.data.createdBy == request.auth.uid;
         allow update: if isAuthenticated() && isOwner(resource.data.createdBy);
         allow delete: if isAuthenticated() && isOwner(resource.data.createdBy);
       }

       // Deny all other access
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```
2. Pastikan rules bisa di-deploy dengan `firebase deploy --only firestore:rules`.

---

## Story 7.2: Firebase Hosting Configuration

### Task 7.2.1: Setup Firebase Hosting
**Subtasks:**
1. Buat file `firebase.json`:
   ```json
   {
     "hosting": {
       "public": "dist",
       "ignore": [
         "firebase.json",
         "**/.*",
         "**/node_modules/**"
       ],
       "rewrites": [
         {
           "source": "**",
           "destination": "/index.html"
         }
       ],
       "headers": [
         {
           "source": "**/*.@(js|css)",
           "headers": [
             {
               "key": "Cache-Control",
               "value": "public, max-age=31536000, immutable"
             }
           ]
         },
         {
           "source": "**/*.@(jpg|jpeg|gif|png|svg|webp|ico)",
           "headers": [
             {
               "key": "Cache-Control",
               "value": "public, max-age=86400"
             }
           ]
         }
       ]
     },
     "firestore": {
       "rules": "firestore.rules"
     }
   }
   ```
2. Buat `.firebaserc`:
   ```json
   {
     "projects": {
       "default": "your-firebase-project-id"
     }
   }
   ```

---

## Story 7.3: Error Handling & Edge Cases

### Task 7.3.1: Review dan perbaiki error handling
**Subtasks:**
1. Pastikan SEMUA operasi async dibungkus `try/catch`.
2. Pastikan semua error menampilkan toast notification.
3. Pastikan loading states ditampilkan di semua operasi.
4. Handle edge cases:
   - Network offline → tampilkan pesan "Koneksi terputus"
   - Firebase quota exceeded → handle error
   - Invalid FCM token → handle response dari FCM API
   - Empty states di semua list/tabel
   - Session expired → redirect ke login

### Task 7.3.2: Buat global error handler (opsional)
**Subtasks:**
1. Buat `src/utils/errorHandler.ts`:
   ```ts
   import { useToast } from 'vue-toastification'

   export function setupGlobalErrorHandler() {
     const toast = useToast()

     window.addEventListener('unhandledrejection', (event) => {
       console.error('Unhandled promise rejection:', event.reason)
       toast.error('Terjadi kesalahan yang tidak terduga')
     })
   }
   ```

---

## Story 7.4: UI Polish & Consistency

### Task 7.4.1: Review konsistensi UI
**Subtasks:**
1. Pastikan semua halaman menggunakan `PageHeader` component.
2. Pastikan semua form menggunakan `BaseInput`, `BaseSelect`, `BaseTextarea` components.
3. Pastikan semua tombol menggunakan `BaseButton` component.
4. Pastikan semua modal menggunakan `BaseModal` component.
5. Pastikan spacing dan padding konsisten di semua halaman.
6. Pastikan warna konsisten (primary: indigo, danger: red, success: green).
7. Pastikan semua icon menggunakan Heroicons.

### Task 7.4.2: Tambahkan loading states yang hilang
**Subtasks:**
1. Review semua halaman:
   - ProjectPage: loading skeleton saat fetch
   - PenggunaPage: loading skeleton saat fetch
   - TransaksiPage: loading skeleton saat fetch
   - DashboardPage: loading skeleton saat fetch stats
2. Review semua form:
   - Tombol submit loading saat proses
   - Input disabled saat submit berlangsung

### Task 7.4.3: Perbaiki responsive design
**Subtasks:**
1. Test semua halaman di viewport:
   - 375px (Mobile S)
   - 768px (Tablet)
   - 1024px (Desktop)
   - 1440px (Desktop L)
2. Fix issues yang ditemukan (overflow, spacing, text wrapping).

---

## Story 7.5: README.md

### Task 7.5.1: Buat README lengkap
**Subtasks:**
1. Buat `README.md` dengan konten:
   ```markdown
   # FCM Web App

   Aplikasi web untuk mencatat pengguna FCM dan melakukan testing push notification.

   ## Tech Stack
   - Vue 3 + TypeScript
   - Vite
   - Tailwind CSS
   - Firebase (Auth, Firestore, Hosting)
   - Pinia
   - VeeValidate + Yup
   - Axios
   - vue-toastification

   ## Features
   - 🔐 Register & Login (Firebase Auth)
   - 📁 Master Project Firebase (CRUD)
   - 👥 Pengguna FCM (CRUD + Token Management)
   - 🚀 Transaksi FCM (Send Push Notification + History)
   - 📊 Dashboard (Stats & Recent Activity)

   ## Prerequisites
   - Node.js 18+
   - npm 9+
   - Firebase project with Auth & Firestore enabled

   ## Setup
   1. Clone repository
   2. Install dependencies: `npm install`
   3. Copy `.env.example` to `.env` and fill in Firebase config
   4. Run development server: `npm run dev`
   5. Build for production: `npm run build`

   ## Environment Variables
   [daftar env variables]

   ## Deployment
   1. `npm run build`
   2. `firebase deploy`

   ## Project Structure
   [folder structure]
   ```

---

## Story 7.6: Build & Deploy

### Task 7.6.1: Final build validation
**Subtasks:**
1. Jalankan `npm run build`:
   - Tidak ada TypeScript errors
   - Tidak ada build errors
   - Dist folder terisi dengan benar
2. Preview build: `npm run preview`:
   - Test semua halaman
   - Test semua flow (auth, CRUD, send notification)
3. Check bundle size — pastikan reasonable (< 500KB gzipped)

### Task 7.6.2: Deployment checklist
**Subtasks:**
1. Verifikasi `.env` terisi dengan Firebase config production.
2. Verifikasi `firebase.json` configured correctly.
3. Verifikasi `firestore.rules` sesuai kebutuhan.
4. Deploy:
   ```bash
   npm run build
   firebase deploy
   ```
5. Buka URL hosting → test semua flow production.
6. Verifikasi:
   - [ ] Register baru berfungsi
   - [ ] Login berfungsi
   - [ ] CRUD Project berfungsi
   - [ ] CRUD Pengguna berfungsi
   - [ ] Kirim notifikasi berfungsi
   - [ ] Riwayat transaksi tampil
   - [ ] Security rules melindungi data
   - [ ] Responsive di mobile

---

## Story 7.7: Cleanup

### Task 7.7.1: Final cleanup
**Subtasks:**
1. Hapus `console.log` yang tidak perlu (keep `console.error` untuk error logging).
2. Hapus komentar TODO yang sudah selesai.
3. Hapus file-file yang tidak digunakan.
4. Pastikan `.gitignore` mencakup semua file yang perlu di-ignore.
5. Pastikan tidak ada hardcoded credentials/values.
6. Formatting code terakhir (Prettier jika ada).

---

## Definition of Done (Epic 07)
- [ ] Firestore security rules terdeploy
- [ ] Firebase Hosting terkonfigurasi
- [ ] Semua error handling reviewed dan diperbaiki
- [ ] UI konsisten di semua halaman
- [ ] Responsive design berfungsi
- [ ] README.md lengkap
- [ ] `npm run build` pass tanpa error
- [ ] Aplikasi terdeploy dan accessible via Firebase Hosting URL
- [ ] Semua fitur berfungsi di production
- [ ] Code cleanup selesai

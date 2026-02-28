# FCM Web App

Aplikasi web untuk mencatat pengguna FCM dan melakukan testing push notification.

## Tech Stack

- **Framework:** Vue 3 + TypeScript (Composition API + `<script setup>`)
- **Build Tool:** Vite 5+
- **Styling:** Tailwind CSS 3 + @tailwindcss/forms
- **Router:** Vue Router 4
- **State:** Pinia
- **Backend:** Firebase 10+ (Auth, Firestore, Cloud Messaging)
- **Form Validation:** VeeValidate 4 + Yup
- **Notification UI:** vue-toastification
- **HTTP (FCM send):** Axios
- **Icons:** Heroicons (@heroicons/vue)
- **Deployment:** Firebase Hosting

## Features

- Register & Login (Firebase Auth email/password)
- Master Project Firebase (CRUD)
- Pengguna FCM (CRUD + Token Management)
- Transaksi FCM (Send Push Notification + History)
- Dashboard (Stats & Recent Activity)
- Responsive Layout (Sidebar + Navbar)

## Prerequisites

- Node.js 18+
- npm 9+
- Firebase project with Auth & Firestore enabled

## Setup

1. Clone repository:
   ```bash
   git clone <repo-url>
   cd fcm-web-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy `.env.example` ke `.env` dan isi dengan konfigurasi Firebase:
   ```bash
   cp .env.example .env
   ```

4. Jalankan development server:
   ```bash
   npm run dev
   ```

5. Build untuk production:
   ```bash
   npm run build
   ```

## Environment Variables

| Variable | Deskripsi |
|----------|-----------|
| `VITE_FIREBASE_API_KEY` | Firebase API Key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Messaging Sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase App ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | Firebase Measurement ID |

## Deployment

1. Build aplikasi:
   ```bash
   npm run build
   ```

2. Deploy ke Firebase Hosting:
   ```bash
   firebase deploy
   ```

## Project Structure

```
src/
├── assets/              # Static assets, Tailwind base CSS
├── components/
│   ├── auth/            # Auth-related components
│   ├── layout/          # AppNavbar, AppSidebar
│   ├── project/         # Master Project components
│   ├── pengguna/        # Pengguna FCM components
│   ├── transaksi/       # Transaksi FCM components
│   └── ui/              # Reusable UI (BaseButton, BaseModal, BaseInput, etc.)
├── composables/         # useFCM
├── config/              # firebase.ts (init config)
├── layouts/             # DefaultLayout, AuthLayout
├── pages/               # Route-level views
├── router/              # Router config & guards
├── stores/              # Pinia stores
├── types/               # TypeScript interfaces & types
├── utils/               # Helper functions, error handlers
├── App.vue
└── main.ts
```

## Firestore Collections

| Collection | Deskripsi |
|------------|-----------|
| `firebase_projects` | Master project Firebase |
| `fcm_users` | Data pengguna FCM |
| `fcm_transactions` | Log transaksi pengiriman FCM |

## License

MIT

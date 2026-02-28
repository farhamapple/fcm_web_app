# Tech Stack & Skills — FCM Web App

## Overview
Dokumen ini menjelaskan secara detail seluruh teknologi, library, dan skill yang dibutuhkan untuk membangun FCM Web App.

---

## 1. Frontend Framework

### Vue 3 (v3.4+)
- **Composition API** dengan `<script setup>` syntax
- **Reactive system**: `ref()`, `reactive()`, `computed()`, `watch()`, `watchEffect()`
- **Lifecycle hooks**: `onMounted()`, `onUnmounted()`, `onBeforeMount()`
- **Template refs**: `useTemplateRef()` atau `ref()` untuk akses DOM
- **Provide/Inject** untuk dependency injection antar komponen
- **Teleport** untuk modal/dialog rendering
- **Suspense** (opsional) untuk async component loading

### TypeScript
- Semua file menggunakan TypeScript
- Interface & type definitions di folder `src/types/`
- Generic types untuk reusable composables
- Strict mode enabled di `tsconfig.json`

---

## 2. Build Tool

### Vite 5+
- Lightning-fast HMR (Hot Module Replacement)
- Native ESM-based dev server
- Rollup-based production build
- Environment variables via `.env` files (`VITE_` prefix)
- Plugin ecosystem: `@vitejs/plugin-vue`

---

## 3. Styling

### Tailwind CSS 3+
- Utility-first CSS framework
- Konfigurasi di `tailwind.config.js`
- PostCSS integration
- Custom color palette (indigo, gray, red, green)
- Responsive design: `sm:`, `md:`, `lg:`, `xl:`
- Components: forms plugin (`@tailwindcss/forms`)
- Aspect ratio plugin (opsional)

### Design System (Internal)
| Element | Tailwind Classes |
|---------|-----------------|
| Primary Button | `bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg` |
| Secondary Button | `bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg` |
| Danger Button | `bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg` |
| Input Field | `border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500` |
| Card | `bg-white rounded-xl shadow-sm border border-gray-200 p-6` |
| Table | `min-w-full divide-y divide-gray-200` |
| Badge Success | `bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full` |
| Badge Error | `bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full` |

---

## 4. Routing

### Vue Router 4
- Hash mode atau History mode (pilih History mode untuk production)
- Route lazy loading: `() => import('./pages/XxxPage.vue')`
- Navigation guards: `beforeEach()` untuk auth check
- Route meta fields: `requiresAuth`, `title`
- Nested routes untuk layout structure
- Programmatic navigation: `router.push()`, `router.replace()`

---

## 5. State Management

### Pinia (v2+)
- Official Vue 3 state management
- Setup store syntax (Composition API style)
- Stores:
  - `useAuthStore` — user session, login/logout state
  - `useProjectStore` — master Firebase project CRUD
  - `usePenggunaStore` — pengguna FCM CRUD
  - `useTransaksiStore` — transaksi FCM CRUD & history
- Plugin: `pinia-plugin-persistedstate` (opsional, untuk persist auth state)

---

## 6. Firebase Services

### Firebase SDK v10+
Digunakan 3 service utama:

#### 6a. Firebase Authentication
- **Email/Password** authentication
- Methods: `createUserWithEmailAndPassword()`, `signInWithEmailAndPassword()`, `signOut()`
- Observer: `onAuthStateChanged()` untuk track session
- User profile: `updateProfile()` untuk set displayName

#### 6b. Cloud Firestore
- NoSQL document database
- Collections:
  ```
  firebase_projects/{docId}
    ├── projectName: string
    ├── firebaseConfig: object (apiKey, authDomain, projectId, etc.)
    ├── serverKey: string (untuk FCM HTTP v1 — opsional, legacy)
    ├── serviceAccountKey: string (JSON string, opsional)
    ├── createdAt: Timestamp
    ├── updatedAt: Timestamp
    └── createdBy: string (uid)

  fcm_users/{docId}
    ├── projectId: string (reference ke firebase_projects)
    ├── projectName: string (denormalized)
    ├── userName: string
    ├── fcmToken: string
    ├── deviceInfo: string (opsional)
    ├── isActive: boolean
    ├── createdAt: Timestamp
    ├── updatedAt: Timestamp
    └── createdBy: string (uid)

  fcm_transactions/{docId}
    ├── userId: string (reference ke fcm_users)
    ├── userName: string (denormalized)
    ├── projectId: string (reference ke firebase_projects)
    ├── projectName: string (denormalized)
    ├── fcmToken: string
    ├── title: string
    ├── body: string
    ├── data: object (custom key-value, opsional)
    ├── imageUrl: string (opsional)
    ├── status: 'success' | 'failed'
    ├── response: string (raw response dari FCM API)
    ├── errorMessage: string (jika failed)
    ├── sentAt: Timestamp
    ├── createdBy: string (uid)
    ├── createdAt: Timestamp
    └── updatedAt: Timestamp
  ```
- CRUD operations: `addDoc()`, `getDoc()`, `getDocs()`, `updateDoc()`, `deleteDoc()`
- Queries: `where()`, `orderBy()`, `limit()`, `query()`
- Real-time listeners: `onSnapshot()` (opsional)

#### 6c. Firebase Cloud Messaging (FCM)
- Digunakan untuk **mengirim** push notification ke token yang tersimpan
- Pengiriman via **FCM HTTP v1 API** menggunakan Axios
- Endpoint: `https://fcm.googleapis.com/v1/projects/{project-id}/messages:send`
- Atau Legacy endpoint: `https://fcm.googleapis.com/fcm/send` (dengan server key)
- Payload structure:
  ```json
  {
    "message": {
      "token": "FCM_TOKEN_HERE",
      "notification": {
        "title": "Test Notification",
        "body": "Hello from FCM Web App"
      },
      "data": {
        "key1": "value1"
      }
    }
  }
  ```

#### 6d. Firebase Hosting
- Static site hosting untuk SPA
- `firebase.json` configuration
- Rewrite rules untuk SPA routing
- Deploy via `firebase deploy --only hosting`

---

## 7. Form Handling & Validation

### VeeValidate 4
- Composition API integration: `useForm()`, `useField()`
- Form-level validation
- Field-level validation
- Submission handling dengan `handleSubmit()`

### Yup
- Schema-based validation
- Chained validation rules: `string().required().email()`, `string().required().min(6)`
- Custom error messages dalam Bahasa Indonesia

---

## 8. UI Notifications

### vue-toastification
- Toast notification untuk feedback user
- Types: `success`, `error`, `warning`, `info`
- Position: `top-right`
- Auto close: 3-5 detik
- Usage: `useToast()` composable

---

## 9. HTTP Client

### Axios
- Digunakan khusus untuk mengirim request ke FCM API
- Instance dengan base URL dan headers
- Interceptors untuk error handling
- Request/Response typing dengan TypeScript

---

## 10. Icons

### Heroicons (@heroicons/vue)
- 2 styles: `outline` (24x24) dan `solid` (20x20)
- Import per-icon untuk tree-shaking: `import { HomeIcon } from '@heroicons/vue/24/outline'`
- Icons yang digunakan:
  - Navigation: `HomeIcon`, `FolderIcon`, `UsersIcon`, `PaperAirplaneIcon`
  - Actions: `PlusIcon`, `PencilIcon`, `TrashIcon`, `EyeIcon`
  - Auth: `ArrowRightOnRectangleIcon`, `UserCircleIcon`
  - Status: `CheckCircleIcon`, `XCircleIcon`, `ExclamationTriangleIcon`
  - UI: `MagnifyingGlassIcon`, `ChevronDownIcon`, `XMarkIcon`, `Bars3Icon`

---

## 11. Development Tools

### ESLint + Prettier (opsional, recommended)
- Vue 3 + TypeScript ESLint config
- Prettier untuk code formatting
- Auto-fix on save

### Vue DevTools
- Browser extension untuk debugging Vue 3 apps
- Pinia store inspection
- Router inspection
- Component tree visualization

---

## 12. Dependency Summary

```json
{
  "dependencies": {
    "vue": "^3.4",
    "vue-router": "^4.3",
    "pinia": "^2.1",
    "firebase": "^10.12",
    "axios": "^1.7",
    "vee-validate": "^4.12",
    "yup": "^1.4",
    "vue-toastification": "^2.0.0-rc.5",
    "@heroicons/vue": "^2.1"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0",
    "autoprefixer": "^10.4",
    "postcss": "^8.4",
    "tailwindcss": "^3.4",
    "@tailwindcss/forms": "^0.5",
    "typescript": "^5.4",
    "vite": "^5.4",
    "vue-tsc": "^2.0"
  }
}
```

---

## 13. Environment Variables

```env
# Firebase Config (Main App)
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

---

## 14. Browser Support
- Chrome 90+ (primary)
- Firefox 90+
- Edge 90+
- Safari 15+
- Mobile browsers (responsive)

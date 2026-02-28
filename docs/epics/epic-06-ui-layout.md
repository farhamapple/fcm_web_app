# Epic 06 — UI Layout, Dashboard & Navigation

## Overview
Implementasi layout utama aplikasi (Navbar, Sidebar), halaman Dashboard dengan ringkasan statistik, dan navigasi antar halaman.

---

## Story 6.1: Default Layout

### Task 6.1.1: Buat DefaultLayout.vue
**Subtasks:**
1. Buat `src/layouts/DefaultLayout.vue`:
   - Structure:
     ```
     ┌──────────────────────────────────────────────────┐
     │  Navbar (fixed top)                              │
     ├──────────────┬───────────────────────────────────┤
     │  Sidebar     │  Main Content                    │
     │  (fixed left)│  (scrollable, padded)            │
     │  w-64       │  ml-64                            │
     │              │                                   │
     │              │  <slot />                         │
     │              │                                   │
     └──────────────┴───────────────────────────────────┘
     ```
   - Sidebar collapsible di mobile (hamburger menu)
   - Responsive: sidebar overlay di mobile, fixed di desktop
   - Slot default untuk main content
   - Background main: `bg-gray-50 min-h-screen`

### Task 6.1.2: Buat AppNavbar.vue
**Subtasks:**
1. Buat `src/components/layout/AppNavbar.vue`:
   - Fixed top, full width, z-index tinggi
   - Background: `bg-white border-b border-gray-200 shadow-sm`
   - Left side:
     - Hamburger menu button (mobile only, Bars3Icon)
     - App logo/name: "FCM Web App" (text-indigo-600, font-bold)
   - Right side:
     - User info: displayName atau email (UserCircleIcon)
     - Logout button (ArrowRightOnRectangleIcon, text-gray-500 hover:text-red-600)
   - Emit: `toggle-sidebar` (untuk mobile toggle)
   - Height: `h-16`

### Task 6.1.3: Buat AppSidebar.vue
**Subtasks:**
1. Buat `src/components/layout/AppSidebar.vue`:
   - Props: `isOpen` (boolean, untuk mobile toggle)
   - Emit: `close`
   - Navigation items:
     ```
     Dashboard     (HomeIcon)         → /dashboard
     Projects      (FolderIcon)       → /projects
     Pengguna      (UsersIcon)        → /pengguna
     Transaksi     (PaperAirplaneIcon) → /transaksi
     ```
   - Active state: `bg-indigo-50 text-indigo-600 border-r-2 border-indigo-600`
   - Inactive state: `text-gray-600 hover:bg-gray-50 hover:text-gray-900`
   - Gunakan `useRoute()` untuk detect active route
   - Mobile: overlay sidebar (absolute positioning), close on item click
   - Desktop: fixed sidebar, always visible
   - Width: `w-64`
   - Background: `bg-white border-r border-gray-200`
   - Padding: `pt-16` (di bawah navbar)

---

## Story 6.2: Dashboard Page

### Task 6.2.1: Buat DashboardPage.vue
**Subtasks:**
1. Buat `src/pages/DashboardPage.vue`:
   - Gunakan DefaultLayout
   - Header:
     - Title: "Dashboard"
     - Subtitle: "Selamat datang, {displayName}!"
   - Stats Cards (grid 4 kolom di desktop, 2 di mobile):
     ```
     ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
     │ FolderIcon   │ │ UsersIcon    │ │ CheckCircle  │ │ XCircleIcon  │
     │ Total        │ │ Total        │ │ Notifikasi   │ │ Notifikasi   │
     │ Project      │ │ Pengguna     │ │ Berhasil     │ │ Gagal        │
     │     3        │ │     12       │ │     45       │ │     2        │
     └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
     ```
   - Tabel 5 Transaksi Terakhir:
     - Title: "Transaksi Terakhir"
     - Link "Lihat Semua" → /transaksi
     - Kolom: Tanggal, Project, Pengguna, Judul, Status
   - Quick Action Buttons:
     - "Tambah Project" → /projects (dengan query param atau state untuk auto-open modal)
     - "Tambah Pengguna" → /pengguna
     - "Kirim Notifikasi" → /transaksi
2. Di `onMounted()`:
   - Fetch semua data dari stores (projects, pengguna, transaksi)
   - Ambil counts dari getters

### Task 6.2.2: Buat StatCard.vue
**Subtasks:**
1. Buat `src/components/ui/StatCard.vue`:
   - Props: `title: string`, `value: number | string`, `icon: Component`, `color: string` ('indigo' | 'green' | 'red' | 'blue')
   - Tampilan:
     - Icon di kiri (bg-{color}-100, text-{color}-600, rounded-lg, p-3)
     - Title di kanan atas (text-sm text-gray-500)
     - Value di kanan bawah (text-2xl font-bold text-gray-900)
   - Card styling: BaseCard

---

## Story 6.3: Breadcrumb (Opsional)

### Task 6.3.1: Buat AppBreadcrumb.vue
**Subtasks:**
1. Buat `src/components/layout/AppBreadcrumb.vue` (opsional):
   - Auto-generate dari route meta
   - Separator: ChevronRightIcon
   - Last item: bold/active state
   - Example: `Dashboard > Projects`

---

## Story 6.4: Page Header Component

### Task 6.4.1: Buat PageHeader.vue
**Subtasks:**
1. Buat `src/components/ui/PageHeader.vue`:
   - Props: `title: string`, `subtitle?: string`
   - Slots: `actions` (untuk tombol-tombol di kanan)
   - Layout: flex justify-between
   - Title: `text-2xl font-bold text-gray-900`
   - Subtitle: `text-sm text-gray-500 mt-1`
   - Digunakan di semua halaman sebagai standard header

---

## Story 6.5: Empty State Component

### Task 6.5.1: Buat BaseEmptyState.vue
**Subtasks:**
1. Buat `src/components/ui/BaseEmptyState.vue`:
   - Props: `icon: Component`, `title: string`, `description: string`, `actionLabel?: string`
   - Emit: `action`
   - Center aligned
   - Large icon (text-gray-300, w-16 h-16)
   - Title: `text-lg font-medium text-gray-900`
   - Description: `text-sm text-gray-500`
   - Action button (opsional): primary variant

---

## Story 6.6: Loading Skeleton Component

### Task 6.6.1: Buat BaseSkeleton.vue
**Subtasks:**
1. Buat `src/components/ui/BaseSkeleton.vue`:
   - Props: `type` ('text' | 'card' | 'table-row'), `count` (number, default 3)
   - Animasi: `animate-pulse bg-gray-200 rounded`
   - Table row skeleton: beberapa kolom dengan lebar bervariasi
   - Card skeleton: rectangle dengan beberapa line

---

## Story 6.7: Update App.vue & Router

### Task 6.7.1: Update App.vue dengan auth loading state
**Subtasks:**
1. Update `src/App.vue`:
   - Tampilkan full-page loading spinner saat auth state sedang di-resolve
   - Setelah resolve, render `<RouterView />`
   - Loading spinner: centered, indigo color, "Memuat aplikasi..."

### Task 6.7.2: Pastikan semua route menggunakan layout yang benar
**Subtasks:**
1. Login & Register → AuthLayout (tanpa sidebar/navbar)
2. Dashboard, Projects, Pengguna, Transaksi → DefaultLayout (dengan sidebar/navbar)
3. Implementasi via nested routes atau per-page layout wrapper

---

## Story 6.8: Responsive Design

### Task 6.8.1: Pastikan semua halaman responsive
**Subtasks:**
1. Mobile (< 640px):
   - Sidebar tersembunyi, bisa dibuka via hamburger
   - Tabel scroll horizontal
   - Stats cards: grid 2 kolom atau stack
   - Modal full-width
   - Form fields full-width
2. Tablet (640px - 1024px):
   - Sidebar collapsible
   - Stats cards: grid 2 kolom
   - Modal medium width
3. Desktop (> 1024px):
   - Sidebar fixed
   - Stats cards: grid 4 kolom
   - Modal centered dengan max-width

---

## Story 6.9: Validasi Layout

### Task 6.9.1: Validasi
**Subtasks:**
1. Jalankan `npm run build` — pastikan tidak ada error.
2. Testing:
   - Navbar menampilkan user info dan logout button
   - Sidebar navigasi bekerja (highlight active route)
   - Dashboard menampilkan stats dan recent transactions
   - Mobile hamburger menu berfungsi
   - Sidebar tutup saat klik menu item (mobile)
   - Semua halaman menggunakan layout konsisten
   - Responsive di berbagai ukuran layar

---

## Definition of Done (Epic 06)
- [ ] DefaultLayout dengan Navbar + Sidebar berfungsi
- [ ] AuthLayout untuk login/register berfungsi
- [ ] Dashboard menampilkan stats dan recent transactions
- [ ] Navigasi sidebar bekerja dengan active state
- [ ] Mobile responsive (hamburger menu, collapsible sidebar)
- [ ] Komponen UI (StatCard, PageHeader, EmptyState, Skeleton) terbuat
- [ ] Semua halaman konsisten menggunakan layout system
- [ ] `npm run build` pass tanpa error

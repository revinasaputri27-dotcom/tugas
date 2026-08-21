# Business Todo App

Aplikasi manajemen tugas dan operasional tim berbasis React dan Vite. Aplikasi ini membantu pengguna mengelola task, project, deadline, prioritas, status pekerjaan, anggota tim, dan laporan dalam satu dashboard.

## Fitur Utama

- Halaman login sebelum masuk ke aplikasi
- Dashboard dengan ringkasan produktivitas dan status task
- Manajemen project dan deadline
- Pembuatan dan pengeditan task
- Status task: Todo, Progress, Review, dan Completed
- Prioritas task: Low, Medium, High, dan Urgent
- Filter task berdasarkan prioritas dan project
- Penugasan task kepada anggota tim
- Dukungan task berulang dan checklist
- Team Management untuk menambah anggota tim
- Reports untuk melihat ringkasan pekerjaan
- Settings untuk pengaturan workspace
- Penyimpanan task dan project di `localStorage` browser

## Teknologi

- React 18
- Vite
- Tailwind CSS
- PostCSS

## Persyaratan

- Node.js versi 18 atau lebih baru
- npm

## Instalasi

1. Clone repository atau buka folder project.
2. Install dependencies:

```bash
npm install
```

3. Jalankan development server:

```bash
npm run dev
```

4. Buka URL yang ditampilkan Vite, biasanya:

```text
http://localhost:5173
```

## Login Demo

Gunakan kredensial berikut pada halaman login:

- Email: `demo@company.com`
- Password: `demo123`

Setelah login berhasil, aplikasi akan membuka halaman Dashboard.

## Perintah yang Tersedia

```bash
npm run dev       # Menjalankan development server
npm run build     # Membuat production build
npm run preview   # Menjalankan preview production build
```

## Struktur Project

```text
.
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── src
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

## Catatan Data

Data task dan project disimpan di `localStorage` browser dengan key:

- `business-todo-tasks`
- `business-todo-projects`
- `business-todo-auth`

Aplikasi ini belum menggunakan backend atau database eksternal. Data hanya tersedia pada browser dan perangkat yang digunakan.

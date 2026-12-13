# Tugas Praktikum Pertemuan 12 — Dasar Pemrograman Frontend (KK112104)

**Nama:** Galing Surya Nuralif Alamsya  
**NIM:** 1125102206  
**Mata Kuliah:** Dasar Pemrograman Frontend (Semester 3)  
**Dosen Pengampu:** Sony Panca Budiarto, M.Kom.  

---

## Deskripsi Proyek
Proyek ini mengimplementasikan modul **Validasi Input Client-Side**, **Persistensi Web Storage (`localStorage`)**, dan **Optimasi Live Search (`debounce` 400ms)** pada aplikasi **Farm Management System** yang terhubung secara *full-stack* dengan Backend REST API Flask (`Tugas11`) menggunakan autentikasi JWT (`login.html` & `register.html`).

### Fitur Utama yang Diimplementasikan
1. **Autentikasi JWT Full-Stack & Proteksi Mutasi (`auth.js` & `api_service.js`):**
   - Halaman `login.html` terhubung ke endpoint `POST /api/v1/auth/login` dan menyimpan `farm_access_token` serta `farm_user` ke `localStorage`.
   - Wrapper `authorizedRequest()` menyisipkan header `Authorization: Bearer <token>` pada setiap permintaan (`GET`, `POST`, `PUT`, `DELETE`) dan otomatis membersihkan sesi serta mengalihkan ke `login.html` saat menerima respons `401 Unauthorized`.
2. **Validasi Input Sisi Klien (`validateLandForm` di `storage_validator.js`):**
   - Memeriksa panjang minimal nama lahan ($\ge 3$ karakter setelah `.trim()`), luas lahan ($> 0$ Ha), dan Owner ID (bilangan bulat $\ge 1$) sebelum mengirimkan `HTTP POST`, sehingga mencegah pemborosan *request* ke server.
3. **Persistensi State Web Storage (`localStorage` di `storage_validator.js`):**
   - Menyimpan kata kunci pencarian terakhir (`farm_lands_last_search`) dan jumlah item per halaman (`farm_lands_per_page`: `5`, `10`, atau `20`) di dalam blok `try-catch` agar filter tetap bertahan saat halaman di-*refresh* (`F5`).
4. **Optimasi Pencarian Real-Time (`debounce` 400ms):**
   - Menunda eksekusi *request* pencarian `GET` selama `400 ms` setelah pengguna berhenti mengetik untuk mencegah *request flooding* ke server Flask.

### Struktur Direktori
```text
frontend-farm-app(12.1)/
├── index.html                    # Halaman Dashboard Lahan (Validasi Form, Live Search & Paginasi)
├── login.html                    # Halaman Login JWT
├── register.html                 # Halaman Registrasi Akun
├── README.md                     # Dokumentasi & Bukti Pengujian DevTools
├── screenshots/                  # Folder tangkapan layar bukti pengujian
│   ├── 1-validasi-input.png
│   ├── 2-local-storage.png
│   └── 3-debounce-network.png
└── assets/
    ├── css/
    │   └── style.css             # Styling dark theme + kelas .input-invalid & .error-msg
    └── js/
        ├── api_service.js        # Layanan komunikasi HTTP Fetch API & manajemen token JWT
        ├── auth.js               # Logika autentikasi Login & Register
        ├── state_ui.js           # Komponen Loading Spinner, Empty State, & Error State
        ├── storage_validator.js  # [Modul 12] Validasi klien, localStorage (try-catch), & debounce
        └── dashboard.js          # [Modul 12] Integrasi validasi, persistensi filter & live search
```

---

## Bukti Pengujian & Inspeksi Browser DevTools

### 1. Validasi Input Sisi Klien (Client-Side Validation)
Saat formulir dikosongkan atau diisi tidak valid lalu tombol **Simpan Data (POST)** ditekan, sistem menampilkan pesan galat merah di bawah setiap kolom dan memblokir pengiriman *request* ke server (**0 request POST** pada tab Network).

![Bukti Validasi Input](screenshots/1-validasi-input.png)

### 2. Persistensi State via Web Storage (`localStorage`)
Kata kunci pencarian terakhir (`farm_lands_last_search`) dan pilihan jumlah item per halaman (`farm_lands_per_page`) tersimpan di browser melalui `localStorage` sehingga pengaturan filter tetap bertahan meskipun halaman di-*refresh* (`F5`).

![Bukti Local Storage](screenshots/2-local-storage.png)

### 3. Optimasi Pencarian Real-Time (`debounce` 400ms)
Pengetikan kata kunci pada kolom pencarian dibungkus dengan fungsi *Higher-Order Function* `debounce(400)`. Saat mengetik kata `"kebun"` (5 huruf), browser hanya mengirimkan **1 kali request `GET`** setelah jeda 400 ms, bukan 5 *request* terpisah.

![Bukti Debounce Network](screenshots/3-debounce-network.png)
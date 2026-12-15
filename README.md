# PT Guna Raya Teknik — Situs E-Commerce & Booking Servis AC

Situs publik + admin dashboard (demo) untuk kontraktor HVAC **PT Guna Raya Teknik**:
penjualan unit AC (Daikin, Gree, Panasonic, LG, Mitsubishi Electric), jasa instalasi
split/cassette/duct/VRV, cuci AC, isi freon, dan perbaikan — dengan checkout /
permintaan penawaran via WhatsApp.

Dibangun dengan **HTML5, CSS3, dan JavaScript vanilla (ES6+)**. Tanpa framework,
tanpa build step, tanpa package manager. Satu-satunya dependensi eksternal adalah
Three.js dari CDN (untuk visual hero) — dan situs tetap berfungsi penuh tanpa itu.

## Struktur Proyek

```
guna-raya-teknik/
├── index.html          # Landing page publik
├── admin.html          # Admin dashboard (demo login + CRUD)
├── .nojekyll           # Menonaktifkan Jekyll di GitHub Pages
├── vercel.json         # Konfigurasi Vercel (cleanUrls)
├── netlify.toml        # Konfigurasi Netlify (publish ".", security headers)
├── README.md
├── css/
│   └── style.css       # Design system lengkap (responsif, WCAG AA)
└── js/
    ├── data.js         # Data demo + lapisan penyimpanan localStorage + preset SVG
    ├── app.js          # Kontrol halaman publik (filter, cart, modal, estimator)
    ├── admin.js        # Login demo + CRUD produk/artikel + reset data
    └── three-bg.js     # Visual hero Three.js (WebGL, fallback statis)
```

## Menjalankan Secara Lokal

**Cara 1 (paling simpel):** buka `index.html` langsung di browser.
Semua aset memakai path relatif (`./css/...`, `./js/...`) sehingga bekerja
tanpa server — kecuali visual hero Three.js perlu koneksi internet untuk CDN.

**Cara 2 (dengan server statis, apa pun favorit Anda):**

```bash
# Python
python3 -m http.server 8080
# atau Node
npx serve .
# lalu buka http://localhost:8080
```

## Admin Dashboard (Demo)

Buka `admin.html`. Kredensial demo **sudah terisi di form**:

- Email: `admin@gunarayateknik.co.id`
- Kata sandi: `admin123`

Fitur:

- CRUD **Produk & Jasa** (judul, kategori Unit AC / Jasa Servis, merek/spesifikasi,
  kapasitas PK, harga IDR, preset gambar, deskripsi).
- CRUD **Microblog** (judul, kategori, tanggal, ringkasan, isi lengkap).
- Tombol **Reset ke Data Demo** mengembalikan katalog & artikel ke kondisi awal.
- Semua perubahan tersimpan di `localStorage` browser dan **langsung tercermin**
  saat Anda membuka `index.html` (di browser/perangkat yang sama).

> ⚠️ **Batasan demo (disorot juga oleh banner di halaman):** login ini adalah
> simulasi di sisi browser — bukan autentikasi aman untuk produksi. Jangan
> gunakan sandi asli. Data tersimpan per-browser, tidak ada server/backend.

## Deployment

Proyek ini 100% statis dan siap deploy tanpa perubahan kode di ketiga platform.

### Vercel

1. Push repo ini ke GitHub/GitLab.
2. Di Vercel: **Add New → Project → Import** repo tersebut.
3. Vercel otomatis mendeteksi situs statis — biarkan **Build Command** dan
   **Output Directory** kosong/default (`./`).
4. Deploy. `vercel.json` sudah mengaktifkan `cleanUrls`.

Alternatif tanpa Git: `npx vercel` dari folder proyek.

### Netlify

1. Push repo ini, lalu di Netlify: **Add new site → Import an existing project**.
2. Build command: *(kosong)* — `netlify.toml` sudah mengatur
   `publish = "."` plus security headers (X-Frame-Options, X-Content-Type-Options,
   Referrer-Policy).
3. Deploy.

Alternatif drag-and-drop: tarik folder proyek ke **app.netlify.com/drop**.

### GitHub Pages

1. Push repo ini ke GitHub.
2. Buka **Settings → Pages → Build and deployment**.
3. Source: **Deploy from a branch** → branch `main` (atau `gh-pages`), folder `/ (root)`.
4. Save — situs akan tayang di `https://username.github.io/<repo>/`.

File `.nojekyll` sudah disertakan agar GitHub Pages tidak memproses file dengan
Jekyll, dan seluruh aset memakai path relatif sehingga situs tetap bekerja di
subpath (`username.github.io/<repo>/`).

## Catatan Teknis

- **Responsif penuh**: hamburger menu di layar sempit, grid yang collapse ke satu
  kolom, tabel admin scroll horizontal di dalam container.
- **Aksesibilitas**: semantik HTML5 (`header`/`nav`/`main`/`section`/`article`/`footer`),
  skip-link, fokus terlihat, kontras warna WCAG AA, `aria-*` pada kontrol.
- **`prefers-reduced-motion`**: animasi reveal & Three.js dinonaktifkan otomatis.
- **Degrasi anggun**: tanpa WebGL/WebGPU → visual statis; tanpa localStorage
  (mode privat) → data demo tetap dipakai hanya-baca.
- **Semua copy publik dalam Bahasa Indonesia.**

## Lisensi & Batasan

Konten (nama perusahaan, testimoni, harga, nomor telepon, proyek) adalah
**data demonstrasi** untuk keperluan pratinjau — bukan entitas atau transaksi nyata.
Testimoni diberi label jelas sebagai konten demonstrasi.

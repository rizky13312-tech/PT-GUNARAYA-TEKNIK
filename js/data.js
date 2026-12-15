/* =============================================================
   PT Guna Raya Teknik — js/data.js
   Shared data layer: default demo data, SVG art presets,
   localStorage store (products, services, posts), helpers.
   Used by both index.html and admin.html.
   ============================================================= */
'use strict';

/* ---------- Namespace & constants ---------- */
const GRT = window.GRT || {};
window.GRT = GRT;

GRT.STORAGE_KEYS = {
  products: 'grt_products_v1',
  posts: 'grt_posts_v1',
  session: 'grt_admin_session_v1'
};

GRT.COMPANY = {
  name: 'PT Guna Raya Teknik',
  tagline: 'Solusi Instalasi, Servis & Penjualan AC Terpercaya di Seluruh Indonesia',
  phone: '+62 812-9000-1234',
  whatsapp: '6281290001234', // digits only, for wa.me links
  email: 'info@gunarayateknik.co.id',
  address: 'Jl. Teknik Raya No. 88, Kawasan Industri Pulogadung, Jakarta Timur 13960',
  hours: 'Senin–Sabtu 08.00–17.00 WIB (Hotline darurat 24 jam)'
};

/* ---------- SVG art presets (product images) ----------
   Clean inline SVG illustrations — zero network requests,
   guaranteed render, and tiny payload. Each preset is a
   function returning an SVG string so we can recolor. */
GRT.SVG_PRESETS = {
  'ac-split': (t) => `
<svg viewBox="0 0 400 260" role="img" aria-label="Ilustrasi unit AC split dinding" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gsp${t}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F8FAFC"/><stop offset="1" stop-color="#CBD5E1"/>
    </linearGradient>
    <linearGradient id="gsv${t}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#38BDF8" stop-opacity=".9"/><stop offset="1" stop-color="#0284C7" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="400" height="260" rx="18" fill="#0F172A"/>
  <circle cx="330" cy="52" r="90" fill="#0284C7" opacity=".12"/>
  <circle cx="60" cy="210" r="70" fill="#38BDF8" opacity=".10"/>
  <rect x="70" y="60" width="260" height="86" rx="14" fill="url(#gsp${t})" stroke="#94A3B8" stroke-width="1.5"/>
  <rect x="86" y="76" width="150" height="10" rx="5" fill="#94A3B8" opacity=".55"/>
  <rect x="86" y="96" width="96" height="6" rx="3" fill="#64748B" opacity=".45"/>
  <circle cx="300" cy="98" r="7" fill="#0284C7"/>
  <rect x="70" y="146" width="260" height="14" rx="7" fill="#475569" opacity=".9"/>
  <g stroke="url(#gsv${t})" stroke-width="3" stroke-linecap="round" opacity=".85">
    <path d="M110 182 q0 22 22 22"/>
    <path d="M160 182 q0 30 30 30"/>
    <path d="M215 182 q0 24 24 24"/>
    <path d="M265 182 q0 34 34 34"/>
  </g>
  <g stroke="#38BDF8" stroke-width="1.6" opacity=".5" stroke-linecap="round">
    <path d="M118 160 h180" />
  </g>
</svg>`,
  'ac-cassette': (t) => `
<svg viewBox="0 0 400 260" role="img" aria-label="Ilustrasi unit AC cassette plafon" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gcx${t}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F8FAFC"/><stop offset="1" stop-color="#B7C3D4"/>
    </linearGradient>
  </defs>
  <rect width="400" height="260" rx="18" fill="#0F172A"/>
  <circle cx="200" cy="130" r="110" fill="#0284C7" opacity=".10"/>
  <rect x="110" y="38" width="180" height="70" rx="10" fill="url(#gcx${t})" stroke="#94A3B8" stroke-width="1.5"/>
  <rect x="124" y="50" width="152" height="34" rx="8" fill="#E2E8F0"/>
  <circle cx="200" cy="108" r="26" fill="#0F172A" opacity=".85"/>
  <g stroke="#38BDF8" stroke-width="3" stroke-linecap="round" opacity=".9">
    <path d="M200 134 v-40"/><path d="M186 122 l14 12 14-12"/>
  </g>
  <g stroke="#7DD3FC" stroke-width="2.2" stroke-linecap="round" opacity=".6">
    <path d="M150 130 q-26 0 -30 -26"/>
    <path d="M150 130 q-26 0 -30 26"/>
    <path d="M250 130 q26 0 30 -26"/>
    <path d="M250 130 q26 0 30 26"/>
  </g>
  <g stroke="#94A3B8" stroke-width="1.4" opacity=".5" stroke-dasharray="6 8">
    <path d="M130 150 h140" /><path d="M130 158 h140"/>
  </g>
  <rect x="150" y="170" width="100" height="8" rx="4" fill="#475569"/>
  <text x="200" y="220" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" fill="#7DD3FC">4-arah sejuk merata</text>
</svg>`,
  'ac-vrv': (t) => `
<svg viewBox="0 0 400 260" role="img" aria-label="Ilustrasi sistem VRV multi indoor" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gvv${t}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0284C7"/><stop offset="1" stop-color="#38BDF8"/>
    </linearGradient>
  </defs>
  <rect width="400" height="260" rx="18" fill="#0F172A"/>
  <circle cx="70" cy="60" r="80" fill="#0284C7" opacity=".12"/>
  <rect x="40" y="52" width="120" height="120" rx="12" fill="url(#gvv${t})" opacity=".92"/>
  <g stroke="#0F172A" stroke-width="2"><path d="M60 80 h80"/><path d="M60 100 h80"/><path d="M60 120 h80"/></g>
  <rect x="52" y="138" width="96" height="16" rx="8" fill="#0F172A" opacity=".4"/>
  <g stroke="#38BDF8" stroke-width="2" opacity=".65" stroke-linecap="round">
    <path d="M170 92 q60 -30 120 -30"/>
    <path d="M170 100 q60 0 120 -6"/>
    <path d="M170 112 q60 26 120 20"/>
    <path d="M170 122 q60 46 120 52"/>
  </g>
  <g fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.2">
    <rect x="292" y="42" width="70" height="26" rx="6"/>
    <rect x="292" y="88" width="70" height="26" rx="6"/>
    <rect x="292" y="134" width="70" height="26" rx="6"/>
    <rect x="292" y="180" width="70" height="26" rx="6"/>
  </g>
  <g fill="#0284C7">
    <circle cx="350" cy="55" r="4"/><circle cx="350" cy="101" r="4"/>
    <circle cx="350" cy="147" r="4"/><circle cx="350" cy="193" r="4"/>
  </g>
  <text x="100" y="210" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" fill="#7DD3FC">Outdoor VRV/VRF</text>
</svg>`,
  'service-clean': (t) => `
<svg viewBox="0 0 400 260" role="img" aria-label="Ilustrasi servis cuci AC" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gcl${t}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#38BDF8" stop-opacity=".5"/><stop offset="1" stop-color="#0284C7" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="400" height="260" rx="18" fill="#0F172A"/>
  <rect x="70" y="46" width="240" height="70" rx="10" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.5"/>
  <rect x="86" y="60" width="120" height="8" rx="4" fill="#94A3B8" opacity=".5"/>
  <g stroke="#0284C7" stroke-width="4" stroke-linecap="round" opacity=".85">
    <path d="M120 120 v30"/><path d="M160 120 v44"/><path d="M200 120 v36"/><path d="M240 120 v48"/>
  </g>
  <path d="M120 120 q40 -14 120 0 l0 0" fill="none"/>
  <g stroke="url(#gcl${t})" stroke-width="10" stroke-linecap="round" opacity=".8">
    <path d="M120 130 q-14 30 6 52"/><path d="M200 130 q14 30 -6 56"/>
  </g>
  <g fill="#7DD3FC" opacity=".8">
    <circle cx="96" cy="196" r="4"/><circle cx="300" cy="182" r="4"/><circle cx="330" cy="216" r="3"/>
  </g>
  <rect x="60" y="206" width="280" height="34" rx="10" fill="#0284C7" opacity=".16"/>
  <text x="200" y="228" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" fill="#7DD3FC">Steam wash &amp; vakum dust</text>
</svg>`,
  'service-install': (t) => `
<svg viewBox="0 0 400 260" role="img" aria-label="Ilustrasi jasa pasang AC dengan pipa tembaga" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gin${t}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#F59E0B"/><stop offset="1" stop-color="#EA580C"/>
    </linearGradient>
  </defs>
  <rect width="400" height="260" rx="18" fill="#0F172A"/>
  <circle cx="320" cy="50" r="80" fill="#EA580C" opacity=".10"/>
  <rect x="60" y="52" width="180" height="62" rx="10" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.5"/>
  <rect x="74" y="64" width="90" height="8" rx="4" fill="#94A3B8" opacity=".5"/>
  <circle cx="216" cy="76" r="6" fill="#0284C7"/>
  <path d="M240 84 q60 6 60 60" fill="none" stroke="#D97706" stroke-width="7" stroke-linecap="round"/>
  <path d="M240 84 q60 6 60 60" fill="none" stroke="#FCD34D" stroke-width="3" stroke-linecap="round"/>
  <rect x="300" y="144" width="14" height="80" rx="7" fill="url(#gin${t})"/>
  <rect x="280" y="140" width="54" height="14" rx="7" fill="#B45309"/>
  <g stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round" opacity=".7">
    <path d="M96 118 q0 20 20 20"/><path d="M140 118 q0 26 24 26"/>
  </g>
  <g fill="#7DD3FC" opacity=".7">
    <circle cx="80" cy="210" r="3"/><circle cx="120" cy="226" r="3"/><circle cx="170" cy="214" r="3"/>
  </g>
  <text x="200" y="240" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" fill="#FDBA74">Pipa tembaga + braket rapi</text>
</svg>`,
  'service-repair': (t) => `
<svg viewBox="0 0 400 260" role="img" aria-label="Ilustrasi perbaikan AC dan isi freon" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="grp${t}" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#38BDF8" stop-opacity=".55"/><stop offset="1" stop-color="#38BDF8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="260" rx="18" fill="#0F172A"/>
  <circle cx="230" cy="130" r="95" fill="url(#grp${t})"/>
  <rect x="90" y="70" width="170" height="56" rx="10" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.5"/>
  <rect x="104" y="82" width="84" height="7" rx="3.5" fill="#94A3B8" opacity=".5"/>
  <g transform="rotate(-18 262 150)">
    <rect x="236" y="128" width="64" height="40" rx="8" fill="#0284C7"/>
    <rect x="248" y="142" width="40" height="6" rx="3" fill="#7DD3FC"/>
  </g>
  <g fill="#38BDF8">
    <circle cx="120" cy="170" r="4"/><circle cx="150" cy="188" r="3"/><circle cx="185" cy="176" r="5"/><circle cx="215" cy="200" r="3"/>
  </g>
  <g stroke="#7DD3FC" stroke-width="1.6" opacity=".6" stroke-dasharray="4 10">
    <path d="M120 170 q30 40 120 34"/>
  </g>
  <rect x="80" y="206" width="240" height="30" rx="8" fill="#EA580C" opacity=".14"/>
  <text x="200" y="226" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" fill="#FDBA74">Cek tekanan &amp; isi freon R32/R410</text>
</svg>`
};

GRT.svgPreset = function (key) {
  const fn = GRT.SVG_PRESETS[key];
  return fn ? fn(key.replace(/[^a-z]/gi, '') || 'x') : GRT.SVG_PRESETS['ac-split']('fb');
};

/* ---------- Default demo data ---------- */
GRT.DEFAULT_PRODUCTS = [
  {
    id: 'p1',
    category: 'unit', // 'unit' = Unit AC, 'service' = Jasa Servis
    title: 'AC Split Inverter 1 PK — Daikin FTV35AXV14',
    brand: 'Daikin FTV35AXV14, Inverter, R32',
    capacity: '1 PK (≈ 9.000 BTU/h)',
    price: 4899000,
    image: 'ac-split',
    badge: 'Best Seller',
    description: 'Unit split inverter hemat listrik untuk kamar & ruang keluarga hingga 12 m². Sudah termasuk garansi resmi 3 tahun kompresor.'
  },
  {
    id: 'p2',
    category: 'unit',
    title: 'AC Split 1/2 PK — Gree Puro',
    brand: 'Gree Puro, Inverter, R32',
    capacity: '1/2 PK (≈ 5.000 BTU/h)',
    price: 2899000,
    image: 'ac-split',
    badge: 'Hemat Energi',
    description: 'Pilihan hemat untuk kamar tidur atau kost-kostan. Konsumsi daya rendah dengan mode tidur (sleep mode) senyap.'
  },
  {
    id: 'p3',
    category: 'unit',
    title: 'AC Split 2 PK — Panasonic CS-YA28VKP',
    brand: 'Panasonic CS-YA28VKP, Standar, R32',
    capacity: '2 PK (≈ 18.000 BTU/h)',
    price: 6590000,
    image: 'ac-split',
    badge: 'Garansi Resmi',
    description: 'Cocok untuk ruang tamu atau kantor kecil 18–24 m². Teknologi nanoe untuk menjaga kualitas udara ruangan.'
  },
  {
    id: 'p4',
    category: 'unit',
    title: 'AC Cassette Commercial 3 PK — Mitsubishi Electric',
    brand: 'Mitsubishi Electric MLZ series, Inverter',
    capacity: '3 PK (≈ 27.000 BTU/h)',
    price: 17850000,
    image: 'ac-cassette',
    badge: 'Komersial',
    description: 'Unit cassette plafon 4 arah untuk kafe, ruang pertemuan, atau retail 30–40 m². Sejuk merata tanpa menghabiskan dinding.'
  },
  {
    id: 'p5',
    category: 'unit',
    title: 'Sistem VRV/VRF 10 PK — LG MultiSplit',
    brand: 'LG MultiSplit, VRF, R410A',
    capacity: '10 PK (≈ 90.000 BTU/h)',
    price: 128000000,
    image: 'ac-vrv',
    badge: 'Proyek Gedung',
    description: 'Solusi multi-indoor untuk kantor dan gedung komersial: satu outdoor mengendalikan hingga 8 indoor, kontrol terpusat & efisiensi tinggi.'
  },
  {
    id: 'p6',
    category: 'service',
    title: 'Paket Jasa Pasang AC Baru + Pipa Tembaga',
    brand: 'Pipa tembaga, braket, drainase — SOP pabrik',
    capacity: 'Hingga 1 PK',
    price: 350000,
    image: 'service-install',
    badge: 'Paling Diminati',
    description: 'Pemasangan satu unit AC split standar: pipa tembaga hingga 3 m, braket galvanis, vacuum pump, dan tes bocor. Garansi pengerjaan 90 hari.'
  },
  {
    id: 'p7',
    category: 'service',
    title: 'Paket Cuci AC & Cek Freon',
    brand: 'Steam wash, vakum dust, cek tekanan',
    capacity: 'Per unit',
    price: 125000,
    image: 'service-clean',
    badge: 'Perawatan Rutin',
    description: 'Pembersihan menyeluruh blower, evaporator, dan filter, plus pemeriksaan tekanan freon. Disarankan setiap 3 bulan agar udara sejuk & sehat.'
  },
  {
    id: 'p8',
    category: 'service',
    title: 'Perbaikan AC & Isi Freon R32/R410',
    brand: 'Diagnosa, solder, isi freon',
    capacity: 'Per unit',
    price: 200000,
    image: 'service-repair',
    badge: 'Layanan Darurat',
    description: 'Diagnosa kerusakan, perbaikan kebocoran, pengisian freon R32/R410A, dan pengetesan fungsi unit. Tarif mulai dari, tergantung diagnosis.'
  }
];

GRT.DEFAULT_POSTS = [
  {
    id: 'b1',
    category: 'Tips Perawatan',
    date: '2026-11-28',
    title: 'Cara Menghitung Kebutuhan PK AC Sesuai Luas Ruangan',
    summary: 'AC kurang PK membuat kompresor bekerja keras dan ruangan tetap panas. Begini cara menghitung kebutuhan BTU dengan tepat sebelum membeli unit baru.',
    content: [
      'Aturan umum yang dipakai teknisi HVAC Indonesia: kalikan luas ruangan (m²) dengan 500–600 BTU/h untuk plafon standar 3 meter. Contoh: kamar 3×4 m (12 m²) butuh sekitar 6.000–7.200 BTU/h, alias AC ¾ PK hingga 1 PK.',
      'Tambahkan 10% BTU untuk setiap faktor berikut: ruangan terkena matahari langsung (facing barat/selatan), penghuni lebih dari 2 orang, atau peralatan elektronik yang menyala terus (PC, server). Ruangan terbuka ke area dapur atau lantai atas rumah beratap genteng juga menyerap panas lebih besar.',
      'Contoh perhitungan riil: ruang kantor 5×4 m menghadap barat dengan 3 orang staf. Kebutuhan dasar 20 m² × 600 = 12.000 BTU/h, plus faktor panas (10%) dan orang (20%) menjadi sekitar 15.600 BTU/h — pilih AC 1,5 PK.',
      'Jangan memaksakan AC dengan PK lebih besar dari kebutuhan di kamar kecil: kompresor justru cepat mencapai suhu target lalu mati-nyala terus (short cycling) — hemat listrik di label, boros di tagihan. Konsultasikan survei gratis bersama teknisi kami untuk hasil paling akurat.'
    ].join('\n\n')
  },
  {
    id: 'b2',
    category: 'Tips Perawatan',
    date: '2026-11-15',
    title: 'Tanda-Tanda AC Perlu Cuci Besar & Isi Freon',
    summary: 'Udara berbau, angin lemah, tagihan listrik membengkak? Itu sinyal klasik AC menuntut cuci besar. Kenali 5 gejala sebelum kompresor Anda rusak lebih parah.',
    content: [
      'Pertama, angin keluar lemah dan tidak dingin meski suhu sudah 16°C. Filter dan evaporator yang tertutup debu memblokir aliran udara, sehingga pertukaran panas tidak maksimal.',
      'Kedua, tagihan listrik naik tanpa penambahan pemakaian. Kompresor bekerja lebih lama karena harus mengejar suhu target — debu tebal menurunkan efisiensi hingga 15–25%.',
      'Ketiga, bau apek atau air menetes dari indoor unit. Hal ini menandakan drainase tersumbat lendir dan jamur mulai tumbuh di blower — risiko kesehatan pernapasan bagi keluarga.',
      'Keempat, es terbentuk di pipa atau belakang unit: kemungkinan besar freon berkurang karena kebocoran halus. Kelima, muncul suara berdecit saat start — tekanan freon tidak stabil.',
      'Jika 2 dari 5 gejala ini muncul, jadwalkan cuci besar + cek tekanan freon. Freon tidak "habis dipakai" — jika berkurang berarti ada kebocoran yang harus ditemukan dan disolder, bukan sekadar ditambah.'
    ].join('\n\n')
  },
  {
    id: 'b3',
    category: 'Proyek & Update',
    date: '2026-10-30',
    title: 'Proyek Instalasi VRV Kantor Cabang Surabaya',
    summary: 'Tim kami menyelesaikan instalasi sistem VRV 18 indoor unit untuk kantor cabang perusahaan logistik di Surabaya — selesai 4 hari lebih cepat dari jadwal.',
    content: [
      'Kantor cabang tiga lantai milik perusahaan logistik nasional di kawasan Rungkut, Surabaya, membutuhkan penggantian seluruh sistem pendingin lama tanpa mengganggu operasional 24 jam gudang di bawahnya.',
      'Kami memasang satu outdoor unit VRV berkapasitas 14 PK di rooftop dengan crane, lalu mendistribusikan 18 indoor unit ceiling-cassette dan ducted melalui shaft pipa tembaga yang sudah kami rancang ulang agar tidak memotong langit-langit ruang server.',
      'Pengerjaan memakan 11 hari kerja (estimasi awal 15 hari) karena tim teknologi kami bekerja shift malam untuk tahap yang mengganggu, dan selesai 4 hari lebih cepat dari kontrak. Komisioning dan training operator dilakukan pada hari terakhir, disertai serah terima dokumentasi as-built drawing.',
      'Hasilnya: konsumsi daya pendingin gedung turun 31% dibanding sistem lama, dan suhu tiap ruang kini bisa dikendalikan terpusat dari satu panel. Terima kasih kepada tim Surabaya atas dedikasinya — proyek ke-212 tahun ini. Butuh survei gratis untuk gedung Anda? Hubungi hotline kami.'
    ].join('\n\n')
  }
];

GRT.TESTIMONIALS = [
  {
    name: 'Budi Santoso',
    role: 'Manajer Operasional Ritel, Jakarta',
    rating: 5,
    text: 'Pemasangan 12 unit cassette untuk toko kami selesai satu hari lebih cepat dan pengerjaannya sangat rapi — pipa dan kabel tertata bersih di plafon. Tagihan listrik toko turun terasa setelah ganti ke unit inverter.'
  },
  {
    name: 'Siti Rahmawati',
    role: 'Ibu Rumah Tangga, Surabaya',
    rating: 5,
    text: 'Teknisinya datang tepat waktu, menjelaskan kerusakan dengan jujur, dan tidak ada biaya tambahan di luar penawaran. AC yang tadinya angin lemah sekarang dingin seperti baru lagi. Sangat recommended.'
  },
  {
    name: 'Andi Pangestu',
    role: 'Pemilik Kafe, Makassar',
    rating: 5,
    text: 'Cuci AC rutin tiap 3 bulan untuk 6 unit kafe kami dikerjakan konsisten kualitasnya. Timnya pakai steam wash dan selalu foto before-after. Pelanggan kafe kami nyaman, kami pun tenang.'
  }
];

/* ---------- Storage helpers ---------- */
GRT._read = function (key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const val = JSON.parse(raw);
    return Array.isArray(val) ? val : fallback;
  } catch (e) {
    console.warn('GRT: gagal membaca localStorage, memakai data default.', e);
    return fallback;
  }
};

GRT._write = function (key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn('GRT: gagal menulis ke localStorage (mode privat/quota?). Perubahan hanya berlaku di sesi ini.', e);
    return false;
  }
};

/* ---------- Public store API ---------- */
GRT.getProducts = () => GRT._read(GRT.STORAGE_KEYS.products, GRT.DEFAULT_PRODUCTS);
GRT.getPosts = () => GRT._read(GRT.STORAGE_KEYS.posts, GRT.DEFAULT_POSTS);
GRT.saveProducts = (items) => GRT._write(GRT.STORAGE_KEYS.products, items);
GRT.savePosts = (items) => GRT._write(GRT.STORAGE_KEYS.posts, items);
GRT.resetDemoData = function () {
  localStorage.removeItem(GRT.STORAGE_KEYS.products);
  localStorage.removeItem(GRT.STORAGE_KEYS.posts);
  return { products: GRT.getProducts(), posts: GRT.getPosts() };
};

GRT.newId = (prefix) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- Formatting helpers ---------- */
GRT.formatIDR = (n) => {
  const num = Number(n);
  if (!isFinite(num)) return '—';
  if (num >= 1000000) return 'Rp ' + (num / 1000000).toFixed(num % 1000000 === 0 ? 0 : 1).replace('.', ',') + ' jt';
  return 'Rp ' + num.toLocaleString('id-ID');
};
GRT.formatIDRFull = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
GRT.formatDate = (iso) => {
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};
GRT.sanitize = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/* ---------- WhatsApp cart/checkout links ---------- */
GRT.waLink = (message) =>
  'https://wa.me/' + GRT.COMPANY.whatsapp + '?text=' + encodeURIComponent(message);

GRT.waProductMessage = (item) => {
  const cat = item.category === 'unit' ? 'Unit AC' : 'Jasa Servis';
  return 'Halo ' + GRT.COMPANY.name + ', saya ingin menanyakan: ' +
    '[' + cat + '] ' + item.title + ' (' + GRT.formatIDRFull(item.price) + '). Mohon info ketersediaan & jadwalnya. Terima kasih.';
};

GRT.waCartMessage = (items) => {
  const lines = items.map((it, i) =>
    (i + 1) + '. [' + (it.category === 'unit' ? 'Unit' : 'Jasa') + '] ' + it.title + ' — ' + GRT.formatIDRFull(it.price));
  const total = items.reduce((s, it) => s + Number(it.price || 0), 0);
  return 'Halo ' + GRT.COMPANY.name + ', saya ingin meminta penawaran untuk item berikut:\n\n' +
    lines.join('\n') + '\n\nTotal estimasi: ' + GRT.formatIDRFull(total) +
    '\n\nMohon dibantu konfirmasi ketersediaan, jadwal kunjungan, dan biaya finalnya. Terima kasih.';
};

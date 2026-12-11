# Project Specification: Lemari (Demo Web App)

## 1. Project Overview & Brand Identity

**Lemari** adalah platform *preloved* & *thrift fashion* asal Indonesia yang mengusung konsep **Mindful Fashion**—sebuah antitesis dari *fast fashion*. Lemari hadir untuk memberikan "nyawa kedua" bagi pakaian yang sudah tidak terpakai (*one man's trash is another man's treasure*).

* **Tagline:** `#antigorenggoreng` — Melawan fenomena harga barang *thrift/preloved* di Indonesia yang sering di-*markup* secara tidak masuk akal ("digoreng").

* **Core Values:** Transparansi harga (*fair pricing*), keberlanjutan (*eco-friendly*), dan komunitas yang sadar konsumsi.

* **UI/UX Inspiration:** Mengambil kesederhanaan, kebersihan katalog, dan kemudahan *listing* dari **Vinted**, namun dengan sentuhan editorial yang lebih hangat, *earthy*, dan lokal (bukan salinan 1:1).

### Visual Direction (Design System — Stage 1: Quiet Shell, Loud Moments)

* **Vibe:** Photo-first marketplace yang tenang, ringkas, dan terpercaya—menjadikan foto unggahan pengguna sebagai fokus utama, sementara karakter Lemari hadir pada momen tanda tangan (*signature moments*).

* **Color Palette (Neutral Base + Semantic Status):**

  * Background & Surface: Pure White (`#FFFFFF`)

  * Soft Surface / Strip / Input: `#F7F7F5`

  * Photo Frame / Well: `#F1F1EE`

  * Hairline Border: `#E4E4E0`

  * Primary Ink & Actions: `#16171A` (teks utama & tombol aksi), Secondary Text `#3E4045`, Muted `#686B71`

  * Status Colors (khusus *Label Harga* & *Price Meter*, memenuhi kontras WCAG AA):

    * **Steal Deal:** Blue `#0A5A85` di atas tint `#E6F0F7`

    * **Harga Wajar:** Green `#16703F` (`#1D7A47` bar) di atas tint `#E5F2EA`

    * **Agak Tinggi:** Amber `#8A5300` (`#C27C0E` bar) di atas tint `#FAEFD8`

    * **Indikasi Gorengan:** Red `#B42318` (`#C8321F` bar) di atas tint `#FCEAE8`

* **Typography (Self-Hosted via `@fontsource`):**

  * **Display Font:** `Young Serif` (`@fontsource/young-serif`, weight `400`, lisensi `OFL-1.1`, fallback `Georgia, "Times New Roman", serif`). Digunakan **hanya** untuk wordmark `lemari`, judul halaman (mis. `Jelajah`), dan heading komponen *Label Harga*.

  * **UI, Body & Numerals:** `Hanken Grotesk` (`@fontsource/hanken-grotesk`, weights `400`, `500`, `600`, `700`, lisensi `OFL-1.1`, fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`). Seluruh angka (harga, ukuran, penghitung, dan *countdown timer*) wajib menggunakan `Hanken Grotesk` dengan `font-variant-numeric: tabular-nums`.

* **Signature Component (*Label Harga* Hangtag):** Badge katalog dan *Price Meter* detail produk menggunakan bentuk *hangtag* berlubang dengan tali dan *stub* garis putus-putus yang menampilkan rentang wajar, posisi marker, harga jual, dan tombol *"Pelajari hitungannya"*.

* **Text Budget:** Tidak ada paragraf pada halaman *browsing* (Jelajah). Kartu produk hanya menampilkan foto `4:5`, harga, ukuran, dan satu badge *Label Harga*. Penjelasan rumus dipindahkan ke *tooltip* dan modal *"Pelajari hitungannya"*.

* **Tagline Placement (`#antigorenggoreng`):** Gunakan secara terukur hanya pada *strip* ringkas halaman utama, label *toggle* filter `"Hanya Harga Wajar (#antigorenggoreng)"`, serta *Label Harga* / *Price Meter*. Jangan mengulanginya di *navbar* atau *footer*.

* **Currency & Locale:** Bahasa Indonesia, mata uang Rupiah (`Rp`).

## 2. Tech Stack & Demo Constraints

Karena ini adalah **Demo Web App**, fokus utama adalah pengalaman pengguna yang interaktif, responsif (*mobile-first*), dan langsung bisa dicoba tanpa *setup backend* yang rumit.

* **Framework:** React / Next.js (App Router) atau Vite + React.

* **Styling:** Tailwind CSS.

* **Icons:** Lucide React.

* **State & Persistence:** Client-side state (`React Context` / `Zustand`) dengan *mock data* realistis + `localStorage` agar item yang baru di-upload atau *bid* yang dimasukkan tetap tersimpan selama sesi demo.

## 3. Information Architecture (Anti-Bloat Navigation)

Navigasi dibuat sangat ringkas agar aplikasi tidak terasa penuh sesak:

1. **Jelajah (Main Marketplace):** Feed utama barang *preloved* dengan harga wajar (ala Vinted).

2. **Ruang Tawar (Separated Feature):** Area khusus untuk sistem **Lelang & Open Bid (StockX-style)**. Dipisahkan secara tegas dari feed utama agar tidak merusak pengalaman belanja reguler.

3. **Jual Barang (+ CTA):** Tombol menonjol untuk mengunggah barang dengan fitur *Fair Price Engine*.

4. **Profil & Jejak Hijau:** Ringkasan *listing* pengguna, transaksi/bid aktif, dan dampak lingkungan (*Eco-Impact*).

## 4. Core Features (Main Marketplace)

### 4.1. Discovery Feed & Smart Filters

* **Grid Katalog:** Tampilan *card* bersih (Foto rasio 3:4 atau 4:5, Nama Barang, Brand, Ukuran, Harga, dan **Fair Price Badge**).

* **Filter Ringkas:** Kategori (`Atasan`, `Bawahan`, `Outerwear`, `Sepatu`, `Tas`), Ukuran, Kondisi, Rentang Harga, dan toggle **"Hanya Harga Wajar (#antigorenggoreng)"**.

* **Search Bar:** Pencarian cepat berdasarkan nama barang atau *brand*.

### 4.2. `#antigorenggoreng` — Algorithmic Fair Price Engine

Fitur unggulan Lemari untuk mencegah *overpricing*. Algoritma ini berjalan secara *real-time* saat penjual mengunggah barang dan ditampilkan sebagai indikator transparansi di halaman produk.

* **Logika Perhitungan (Untuk Demo):**
  Penjual memasukkan: `Brand Tier`, `Estimasi Harga Ritel Baru (IDR)`, `Kondisi`, dan `Usia Barang`. *(Catatan: `Kategori` tidak memengaruhi rumus harga, melainkan hanya digunakan untuk filter katalog dan pemetaan angka Eco-Impact).*

  $$
  \text{Suggested Fair Price} = \text{Retail Price} \times \text{Condition Multiplier} \times \text{Age Multiplier} \times \text{Brand Tier Multiplier}
  $$

  * **Condition Multiplier:**

    * *Baru dengan Tag (BNWT):* `0.70`

    * *Seperti Baru (Jarang Pakai):* `0.55`

    * *Baik (Ada tanda pemakaian wajar):* `0.40`

    * *Cukup (Ada minor defect):* `0.25`

  * **Age Multiplier:**

    * *< 1 Tahun:* `1.0`

    * *1 - 2 Tahun:* `0.9`

    * *> 2 Tahun:* `0.8`

  * **Brand Tier Multiplier:**

    * *Fast Fashion (Zara, H&M, Uniqlo, dll.):* `0.80` (depresiasi paling cepat karena produksi masif)

    * *Lokal / Mid-Range:* `1.00` (baseline)

    * *Premium / Heritage / Designer:* `1.15` (nilai jual kembali lebih tahan, tetap dengan batas wajar)

* **Fair Price Range:** $\pm 15\%$ dari `Suggested Fair Price`.

* **Visual Feedback (Price Meter):**

  * **Hijau (`Steal Deal / Super Ramah`):** Harga jual $< 85\%$ dari `Suggested Fair Price` (lebih murah dari batas bawah $-15\%$). Tetap diklasifikasikan sebagai harga wajar dengan apresiasi khusus.

  * **Hijau (`Harga Wajar Verified`):** Harga jual berada di dalam rentang $85\% - 115\%$ ($\pm 15\%$) dari `Suggested Fair Price`. Mendapat *badge* khusus di katalog.

  * **Kuning (`Agak Tinggi`):** Harga $16\% - 30\%$ di atas `Suggested Fair Price` ($116\% - 130\%$).

  * **Merah (`Indikasi Harga Gorengan`):** Harga $> 30\%$ di atas `Suggested Fair Price` ($> 130\%$). Sistem memberikan peringatan halus kepada penjual (dan penanda transparan bagi pembeli) agar tetap sesuai etos `#antigorenggoreng`.

### 4.3. Product Detail Page & "Cerita Barang"

* Galeri foto, detail ukuran, kondisi, *brand*, dan indikator **Transparansi Harga** (menampilkan perbandingan harga jual vs estimasi harga wajar).

* **"Cerita Barang" (Value-Add):** Bagian singkat (1-2 kalimat) dari penjual tentang sejarah baju tersebut (contoh: *"Cuma dipakai sekali pas wisuda, sekarang lemari kepenuhan. Semoga cocok di kamu!"*). Memperkuat ikatan emosional *mindful fashion*.

* **Aksi:** Tombol **Beli Langsung** dan **Tawar Tipis** (maksimal tawar 15% di bawah harga jual agar tidak *lowball*).

### 4.4. Flow Jual Barang (Sell Form)

* Form 1 halaman yang simpel: Upload foto (bisa pakai *placeholder/file picker*), Judul, Kategori, Brand, Brand Tier, Ukuran, Kondisi, Usia Barang, Estimasi Harga Beli Baru, dan "Cerita Barang".

* **Live Fair Price Widget:** Saat penjual mengisi *Brand Tier*, kondisi, usia, dan harga beli baru, widget langsung menampilkan *"Rekomendasi Harga Lemari: Rp X - Rp Y"* dengan tombol satu klik **"Gunakan Harga Rekomendasi"**.

## 5. Separated Feature: "Ruang Tawar" (Price Discovery)

Fitur ini **dipisahkan sepenuhnya** dari Marketplace utama (memiliki tab/halaman sendiri dengan *header* bertema *dark walnut* yang ringkas dan *accent terracotta*) khusus untuk barang *curated/rare/vintage* di mana harga pasar sulit ditentukan oleh algoritma standar.

* **Aturan Header & Copywriting:** Gunakan *header* *dark walnut* yang ringkas (terutama di mobile), label *pill* berkontras tinggi (`bg-white/15` dengan teks putih), serta *copy* singkat berorientasi pengguna (misal judul **"Bursa Tawar & Lelang"** dan satu baris penjelasan—hindari istilah internal spesifikasi seperti *"Area Terpisah"* atau *"dipisahkan dari katalog reguler"*). Sertakan tombol aksi utama **"Pasang Barang"** yang membuka form unggah dengan tipe Ruang Tawar terpilih otomatis.

Tersedia dua mekanisme (atau bisa dipilih lewat *sub-tab*):

1. **Bursa Tawar (StockX-Style Bid/Ask):**

   * Pembeli bisa memasang **Buy Price (Bid)**—berapa harga yang bersedia mereka bayar (harus positif, di atas *Bid Tertinggi*, dan di bawah *Ask Terendah*).

   * Halaman produk menampilkan: **Ask Terendah (Harga Jual Penjual)** vs **Bid Tertinggi (Penawaran Pembeli)**.

   * Penjual bisa langsung klik **"Terima Bid Tertinggi"** untuk *instant match*, atau pembeli bisa klik **"Beli di Harga Ask"**.

2. **Lelang Singkat (Timed Auction):**

   * Barang dibuka dengan harga awal rendah (*Start from Rp 50.000*) dan memiliki *countdown timer* berbasis *timestamp* absolut (`endsAt`) agar akurat setelah *refresh*.

   * Pembeli melakukan *bid* kelipatan (misal: `+Rp 10.000`).

3. **Alur Pasang Barang Ruang Tawar:**

   * Form Jual Barang menyediakan pemilih tipe *listing* di bagian atas: **Harga Tetap (Jelajah)**, **Bursa Tawar**, dan **Lelang**.
   * Untuk **Bursa Tawar** dan **Lelang**, widget *Fair Price Engine* disembunyikan, penjual wajib mencentang **"Barang vintage / langka"**, lalu mengisi harga *Ask* (untuk Bursa Tawar) atau harga awal, durasi (`6 / 12 / 24 / 48 jam`), dan kelipatan bid (untuk Lelang).
   * Barang baru langsung masuk ke sub-tab Ruang Tawar yang sesuai (tidak pernah muncul di feed Jelajah), tersimpan di `localStorage`, dan penjual tidak dapat memasang bid pada barang miliknya sendiri.

## 6. Lightweight Mindful Fashion Touches (Non-Bloated)

* **Jejak Hijau (Eco-Impact Tracker):**

  * Di setiap halaman produk, tampilkan *micro-badge*: *"Dengan menyelamatkan barang ini, kamu menghemat \~X liter air & \~Y kg* $\text{CO}_2$*."*

  * Pemetaan nilai statis (`ECO_IMPACT_BY_CATEGORY`) diselaraskan persis dengan 5 kategori katalog di Section 4.1:

    * **Atasan:** `2.700` liter air, `6` kg $\text{CO}_2$

    * **Bawahan:** `6.500` liter air, `18` kg $\text{CO}_2$

    * **Outerwear:** `5.500` liter air, `16` kg $\text{CO}_2$

    * **Sepatu:** `8.000` liter air, `14` kg $\text{CO}_2$

    * **Tas:** `4.000` liter air, `10` kg $\text{CO}_2$

  * Di halaman Profil & Banner Homepage, tampilkan total kumulatif barang yang diberi "nyawa kedua" oleh komunitas Lemari.

## 7. Mock Data Requirements (Indonesian Context)

Buat minimal **10-12 item mock data** untuk Marketplace Utama dan **4-5 item** untuk Ruang Tawar agar demo langsung terasa hidup:

* **Brand Mix:** Uniqlo, Zara, H&M, Erigo, Compass, Levi's, Carhartt Vintage, Kanky, Cos, dan *local brand* Indonesia lainnya.

* **Harga Realistis:** Berkisar antara `Rp 45.000` hingga `Rp 450.000` (untuk barang reguler) dan beberapa item *curated/vintage* di Ruang Tawar.

* **Variasi Status:** Mayoritas memiliki badge `Harga Wajar Verified` (dan 1-2 item `Steal Deal / Super Ramah`), sertakan 1-2 item dengan status `Indikasi Harga Gorengan` agar fitur deteksi algoritma terlihat jelas saat didemokan.

## 8. Suggested Implementation Order for Antigravity

1. **Setup & Design System:** Inisialisasi project, konfigurasi Tailwind dengan palet warna Lemari, font, dan komponen dasar (Button, Badge, Card, Modal).

2. **Mock Data & State Management:** Buat struktur data produk, fungsi kalkulator *Fair Price Engine*, pemetaan `ECO_IMPACT_BY_CATEGORY`, dan state untuk transaksi/bid.

3. **Layout & Navigation:** Buat Navbar responsif yang memisahkan **Jelajah** dan **Ruang Tawar**, plus Banner *Mindful Fashion* & *Eco-Impact Counter*.

4. **Main Marketplace & Detail Page:** Implementasi grid katalog, filter, halaman detail produk dengan *Price Meter* dan *Cerita Barang*.

5. **Sell Flow:** Buat form unggah barang lengkap dengan *Live Fair Price Suggestion* yang bisa langsung menambahkan item ke katalog.

6. **Ruang Tawar:** Bangun halaman terpisah untuk sistem Bid/Ask (StockX-style) dan Lelang dengan *countdown timer* interaktif.

7. **Polish:** Pastikan tampilan responsif di mobile & desktop, tambahkan *toast notification* saat aksi berhasil (upload, beli, pasang bid).
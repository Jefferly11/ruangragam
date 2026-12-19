# RuangRagam (2.727 Warisan Budaya Takbenda Indonesia)

RuangRagam adalah arsip digital interaktif untuk mengenal, membaca cerita, dan melestarikan **2.727 Warisan Budaya Takbenda Indonesia (WBTbI)** yang telah ditetapkan pemerintah RI (2013-2026).

## Fitur Utama

- **Latar Video Sinematik Budaya Indonesia**: Video latar layar penuh di bagian beranda dengan 4 pilihan adegan (Candi Borobudur, Senja Yogyakarta, Tari Api Bali, Baleganjur Bali) serta kontrol Jeda/Putar yang menghormati `prefers-reduced-motion`.
- **Katalog Resmi 2.727 WBTbI**: Pencarian instan berdasarkan nama budaya, provinsi, atau nomor registrasi; saringan Pulau/Kawasan, 34 Provinsi + Warisan Bersama, 5 Domain resmi, Tahun penetapan (2013-2026), UNESCO, Favorit, dan Sudah Dibaca.
- **Pembaca Cerita Interaktif (Story Reader)**: Setiap budaya memiliki kisah asal-usul, konteks wilayah provinsi, makna budaya, fakta penetapan, dan cara ikut melestarikan. Dilengkapi **Audio Narasi (Bahasa Indonesia)**, pengatur ukuran teks, serta pemuat **Ringkasan Wikipedia Indonesia** langsung.
- **Sebaran Provinsi & Lini Masa**: Grafik batang interaktif jumlah warisan budaya per provinsi dan per tahun penetapan (klik langsung menyaring katalog).
- **Kuis Cerdas Nusantara (2 Mode)**: Tebak Provinsi Asal dan Tebak Domain WBTbI, dengan pilihan tingkat Budaya Populer/UNESCO atau seluruh 2.727 budaya.
- **Paspor Budaya Saya**: Melacak jumlah cerita yang sudah dibaca, sebaran provinsi, lencana pencapaian, dan ekspor catatan favorit/bacaan ke file JSON.
- **Cerita Komunitas & Mode Terang/Gelap**: Pengunjung dapat menambahkan cerita budaya daerahnya ke katalog lokal perangkat, serta berganti tema Terang/Gelap dengan kontras teruji WCAG AA.

## Desain UI/UX (FigCraft)

Cetak biru desain Desktop (1440px), Story Reader Modal, dan Mobile (390px) dibuat menggunakan FigCraft dan tersimpan di `design/ruangragam-ui.figcraft`.

## Menjalankan Secara Lokal

Karena katalog memuat file JSON (`data/wbtb-2727.json`), jalankan melalui server HTTP statis lokal:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

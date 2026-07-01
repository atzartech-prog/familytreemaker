# 🌳 SilsilahKeluarga - Pembuat Silsilah Keluarga Interaktif

Aplikasi berbasis web (Single Page Application - SPA) yang dirancang untuk membuat, memvisualisasikan, mencetak, dan mencadangkan data silsilah keluarga secara mudah. Aplikasi ini ditulis menggunakan teknologi web standar (**HTML, CSS, dan Javascript**) tanpa framework luar sehingga berjalan luring (offline) secara cepat dan aman.

---

## 🌟 Fitur Utama

1. **🌳 Visualisasi Silsilah Ganda**:
   - **Tampilan Pohon Fokus**: Menampilkan 3 generasi berpusat pada satu orang (Orang Tua di atas, Orang Terpilih & Pasangan di tengah, dan Anak-anak di bawah). Klik anggota mana pun untuk memindahkan fokus visual.
   - **Tampilan Bagan Silsilah Lengkap**: Bagan silsilah keturunan lengkap dari leluhur paling atas ke bawah menggunakan garis hubungan silsilah dinamis.
2. **📝 Pengelolaan Anggota & Hubungan**:
   - CRUD Anggota: Tambah, edit, dan hapus data (Nama, Kelamin, Lahir, Wafat, Catatan Riwayat).
   - Penghubung Relasi: Hubungkan anggota sebagai Ayah, Ibu, Pasangan (Suami/Istri), atau Anak dengan mudah.
3. **💾 Fungsi Ekspor / Impor**:
   - **Ekspor JSON**: Unduh seluruh data silsilah keluarga Anda sebagai cadangan file `.json`.
   - **Impor JSON**: Pulihkan kembali data silsilah dari file `.json` cadangan Anda.
4. **👑 Data Contoh Historis**:
   - Muat instan contoh silsilah kerajaan **Majapahit Awal** (mulai dari Raden Wijaya, Gayatri, Tribhuwana Tunggadewi, hingga Hayam Wuruk) untuk mempelajari cara kerja aplikasi.
5. **🖨️ Cetak Siap Pakai**:
   - Dioptimalkan menggunakan media `@media print` sehingga Anda dapat mencetak bagan silsilah secara rapi langsung ke kertas atau menyimpannya sebagai file **PDF** tanpa terganggu tombol navigasi/formulir input.
6. **🌓 Mode Gelap/Terang**:
   - Transisi tema gelap yang nyaman di mata untuk penggunaan malam hari.

---

## 📁 Struktur Berkas Proyek

```text
silsilah-keluarga/
├── index.html        # Kerangka antarmuka (SPA), modal, & ikon SVG
├── style.css         # CSS Desain (Tema Gelap/Terang, Garis Penghubung Silsilah, Media Cetak)
├── app.js            # Logika manipulasi graf keluarga, CRUD, ekspor/impor, & render visual
└── README.md         # Petunjuk penggunaan aplikasi (File ini)
```

---

## 🚀 Cara Menjalankan Aplikasi

### Langkah 1: Aktifkan Server Lokal
Jalankan skrip bantu di terminal Termux Anda:
```bash
./start_silsilah.sh
```
Skrip akan mendeteksi server lokal otomatis (seperti Python) dan menampilkan URL lokal:
```text
Aplikasi berjalan! Buka browser dan buka alamat:
👉 http://localhost:8081
```

### Langkah 2: Buka di Browser
Buka browser di HP/perangkat Anda, lalu ketik alamat `http://localhost:8081`. 

*(Catatan: Anda juga dapat membuka file [index.html](file:///data/data/com.termux/files/home/silsilah-keluarga/index.html) secara langsung di browser tanpa server).*

---

## 🖨️ Panduan Mencetak Silsilah ke Kertas / PDF

1. Buka tab **Bagan Silsilah Lengkap** (atau **Pohon Fokus**).
2. Tentukan anggota silsilah yang ingin dicetak.
3. Klik tombol **Cetak Silsilah** di pojok kanan atas.
4. Jendela cetak sistem akan muncul.
5. Pada pilihan Printer, pilih printer Anda untuk mencetak ke kertas, atau pilih **Simpan sebagai PDF** (Save as PDF) untuk menyimpannya sebagai berkas dokumen digital.

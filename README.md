# TeleHub Student — katalog pre-order

Situs statis untuk usaha TeleHub Student: katalog komponen elektronika, paket bundling,
dan alur pesanan lewat WhatsApp. Tidak ada server, tidak ada database, tidak ada biaya
hosting — semua file di folder ini bisa langsung ditayangkan GitHub Pages.

```
Telehub/
├── index.html              halaman utama (satu halaman)
├── favicon.svg
├── manifest.webmanifest    supaya bisa "Add to home screen" di HP
├── assets/
│   ├── css/style.css
│   └── js/
│       ├── data.js         ← HARGA, BARANG, PAKET, NOMOR WA (edit di sini)
│       └── app.js          logika katalog + keranjang + pesan WhatsApp
├── tools/check_data.py     pemeriksa data katalog
└── README.md
```

---

## 1. Wajib diganti sebelum dipakai

Buka `assets/js/data.js`, cari baris ini (sekitar baris 20):

```js
wa: "62812XXXXXXXX",
```

Ganti dengan nomor WhatsApp admin (Dafa) dalam format internasional, tanpa `+`,
tanpa spasi, tanpa tanda hubung. Contoh kalau nomornya `0812-3456-7890`:

```js
wa: "6281234567890",
```

Selama masih ada huruf `X`, tombol *Kirim pesanan* menolak jalan dan menampilkan
pesan bahwa nomor belum diisi. Itu disengaja supaya link rusak tidak ikut tersebar.

Di file yang sama kamu juga bisa mengubah `jam`, `lokasi`, `titikTemu`, dan `diperbarui`.

---

## 2. Mengubah harga atau menambah barang

Semua isi katalog ada di `data.js`. Satu barang = satu blok:

```js
{ id: "resistor-14w", kategori: "pasif", ikon: "resistor", populer: true,
  nama: "Resistor 1/4 W", spesifikasi: "Nilai bebas, 1 Ω–1 MΩ, toleransi 5%",
  satuan: "10 pcs", harga: 1500 },
```

| field        | arti                                                              |
|--------------|-------------------------------------------------------------------|
| `id`         | nama unik, huruf kecil dan tanda hubung. Jangan didaur ulang.     |
| `kategori`   | harus salah satu `id` di daftar `kategori`                        |
| `ikon`       | `coax`, `resistor`, `cap`, `led`, `ic`, `pcb`, `breadboard`, `battery`, `mcu`, `usb`, `cable` |
| `nama`       | nama yang tampil di kartu                                         |
| `spesifikasi`| satu baris keterangan                                             |
| `satuan`     | `pcs`, `meter`, `10 pcs`, `bungkus`, …                            |
| `harga`      | angka rupiah tanpa titik, misalnya `6500`                         |
| `populer`    | opsional, menampilkan label "Paling dicari"                       |
| `dp`         | opsional, menampilkan label "Perlu DP"                            |

Paket bundling hanya menyimpan `id` barang dan jumlahnya, jadi harganya ikut
berubah sendiri waktu harga barang diubah:

```js
{ id: "paket-rf-dasar", nama: "Paket RF Dasar", untuk: "Praktikum saluran transmisi",
  harga: 19000,
  isi: [ { id: "sma-male-rg58", qty: 1 }, { id: "sma-female-panel", qty: 1 }, { id: "rg58", qty: 1 } ] },
```

Setelah mengubah apa pun, jalankan pemeriksa:

```bash
python tools/check_data.py
```

Yang dicek: id ganda, kategori salah tulis, harga nol atau minus, paket yang
memuat barang yang tidak ada, harga paket yang justru lebih mahal daripada
harga satuan, dan format nomor WhatsApp. Keluar dengan `HASIL: LULUS` kalau aman.

---

## 3. Melihat di komputer

Buka terminal di folder `Telehub`, lalu:

```bash
python -m http.server 8000
```

Buka `http://localhost:8000`. Jangan klik dua kali `index.html` — lewat `file://`
sebagian browser memblokir font dan clipboard.

Cara cepat mengetes alur pesanan:

1. Klik **Tambah** pada dua-tiga barang, lalu buka **Keranjang**.
2. Isi nama, pilih titik temu.
3. Klik **Kirim pesanan ke WhatsApp**.

Kalau nomor WA belum diisi, akan muncul peringatan kuning di bawah — itu benar.
Setelah diisi, WhatsApp terbuka dengan pesan yang sudah rapi berisi daftar
barang, jumlah, dan perkiraan total.

---

## 4. Menayangkan gratis di GitHub Pages

### Cara A — tanpa terminal (paling cepat)

1. Buka <https://github.com/new>.
2. Nama repo: `telehub`. Pilih **Public**. Klik **Create repository**.
3. Di halaman repo kosong, klik **uploading an existing file**.
4. Tarik seluruh **isi** folder `Telehub` (bukan foldernya) ke jendela upload:
   `index.html`, `favicon.svg`, `manifest.webmanifest`, `assets/`, `tools/`, `README.md`.
   Pastikan `index.html` ada di root repo, bukan di dalam subfolder.
5. Klik **Commit changes**.
6. Masuk **Settings → Pages**. Di *Source* pilih **Deploy from a branch**,
   branch `main`, folder `/ (root)`. Klik **Save**.
7. Tunggu 1–2 menit, lalu buka `https://<username>.github.io/telehub/`.

### Cara B — lewat git

```bash
cd "D:/POLBAN/Semester 7/Kewirausahaan/Telehub"
git init
git add .
git commit -m "Katalog TeleHub Student"
git branch -M main
git remote add origin https://github.com/<username>/telehub.git
git push -u origin main
```

Saat `push` pertama, Git Credential Manager akan membuka jendela login GitHub
di browser. Setelah itu baru atur Pages seperti langkah 6 di atas.

### Memperbarui setelah online

```bash
git add .
git commit -m "Perbarui harga"
git push
```

GitHub Pages membangun ulang otomatis dalam ±1 menit.

---

## 5. Yang perlu diketahui dosen dan pembeli

- **Tidak ada transaksi online.** Situs hanya menyusun pesanan lalu mengarahkan
  ke WhatsApp. Pembayaran tetap di tempat (tunai, transfer, atau e-wallet).
- **Harga di katalog adalah perkiraan.** Harga final dikonfirmasi admin setelah
  cek stok, dan pembeli boleh membatalkan kalau harga toko naik.
- **Keranjang disimpan di browser pembeli** (`localStorage`), bukan di server.
  Jadi tidak ada data pribadi yang tersimpan di mana pun.
- **Nomor WhatsApp ada di HTML** dan bisa dibaca siapa saja. Itu wajar untuk
  toko, tapi jangan pakai nomor pribadi yang tidak ingin dihubungi orang asing.

---

## 6. Kalau mau dikembangkan

- Ganti ikon garis dengan foto barang asli: taruh di `assets/img/`, lalu tambah
  `foto: "assets/img/resistor.jpg"` di `data.js` dan pakai di kartu.
- Tambah halaman `terima-kasih.html` untuk pelacakan pesanan sederhana.
- Buat QR code dari URL GitHub Pages untuk pamflet dan stiker meja praktikum.
- Catat pesanan masuk ke spreadsheet supaya laporan keuangan tugas tetap rapi.

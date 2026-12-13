/* =====================================================================
   TeleHub Student — data katalog
   ---------------------------------------------------------------------
   SEMUA HARGA ADA DI FILE INI. Ubah di sini, halaman ikut berubah.
   Setelah mengubah, jalankan:  python tools/check_data.py
   ===================================================================== */

window.TELEHUB = {

  toko: {
    nama: "TeleHub Student",
    ringkas: "Pre-order komponen elektronika, serah terima di kampus.",
    // -----------------------------------------------------------------
    // GANTI NOMOR INI. Format internasional, tanpa "+", tanpa spasi,
    // tanpa tanda hubung. Contoh: 628123456789
    // Selama masih ada huruf X, tombol pesan akan menolak jalan.
    // -----------------------------------------------------------------
    wa: "62812XXXXXXXX",
    jam: "Senin–Jumat, 07.00–18.00 WIB",
    lokasi: "Kampus POLBAN, Gegerkalong Hilir, Bandung Barat",
    diperbarui: "13 Desember 2026",
    titikTemu: [
      "Gedung Teknik Elektro",
      "Kantin POLBAN",
      "Perpustakaan",
      "Depan gerbang kampus"
    ]
  },

  kategori: [
    { id: "rf",     nama: "Konektor & RF",    singkat: "RF" },
    { id: "pasif",  nama: "Komponen pasif",   singkat: "Pasif" },
    { id: "logika", nama: "IC logika",        singkat: "Logika" },
    { id: "pcb",    nama: "PCB & prototyping", singkat: "PCB" },
    { id: "daya",   nama: "Baterai",          singkat: "Baterai" },
    { id: "mcu",    nama: "Mikrokontroler",   singkat: "Mikro" }
  ],

  produk: [
    /* ---- Konektor & RF ---- */
    { id: "sma-female-panel", kategori: "rf", ikon: "coax",
      nama: "Konektor SMA female 50 Ω", spesifikasi: "Panel mount, flange 4 lubang, PTFE",
      satuan: "pcs", harga: 6500 },
    { id: "sma-male-rg58", kategori: "rf", ikon: "coax",
      nama: "Konektor SMA male 50 Ω", spesifikasi: "Crimp untuk kabel RG58",
      satuan: "pcs", harga: 7500 },
    { id: "rg58", kategori: "rf", ikon: "cable",
      nama: "Kabel koaksial RG58 50 Ω", spesifikasi: "Dijual per meter, potong sesuai pesanan",
      satuan: "meter", harga: 6500 },

    /* ---- Komponen pasif ---- */
    { id: "resistor-14w", kategori: "pasif", ikon: "resistor", populer: true,
      nama: "Resistor 1/4 W", spesifikasi: "Nilai bebas, 1 Ω–1 MΩ, toleransi 5%",
      satuan: "10 pcs", harga: 1500 },
    { id: "kapasitor-keramik", kategori: "pasif", ikon: "cap",
      nama: "Kapasitor keramik", spesifikasi: "Nilai bebas, 10 pF–100 nF",
      satuan: "10 pcs", harga: 2500 },
    { id: "elco-100uf", kategori: "pasif", ikon: "cap",
      nama: "Kapasitor elektrolit 100 µF", spesifikasi: "16 V, radial, polar",
      satuan: "pcs", harga: 1000 },
    { id: "led-5mm", kategori: "pasif", ikon: "led", populer: true,
      nama: "LED 5 mm", spesifikasi: "Warna campur: merah, hijau, kuning, biru",
      satuan: "10 pcs", harga: 4000 },

    /* ---- IC logika ---- */
    { id: "ic-74hc04", kategori: "logika", ikon: "ic",
      nama: "IC 74HC04", spesifikasi: "Heksa inverter (gerbang NOT), DIP-14",
      satuan: "pcs", harga: 5500 },
    { id: "ic-74hc08", kategori: "logika", ikon: "ic", populer: true,
      nama: "IC 74HC08", spesifikasi: "Quad 2-input AND, DIP-14",
      satuan: "pcs", harga: 5500 },
    { id: "ic-74hc32", kategori: "logika", ikon: "ic",
      nama: "IC 74HC32", spesifikasi: "Quad 2-input OR, DIP-14",
      satuan: "pcs", harga: 5500 },

    /* ---- PCB & prototyping ---- */
    { id: "fecl3", kategori: "pcb", ikon: "pcb",
      nama: "Bubuk etching FeCl₃", spesifikasi: "Ferric chloride, bungkus 100 g",
      satuan: "bungkus", harga: 10000 },
    { id: "pcb-polos", kategori: "pcb", ikon: "pcb",
      nama: "PCB polos 10 × 10 cm", spesifikasi: "Pertinax single side, tebal 1,6 mm",
      satuan: "lembar", harga: 10000 },
    { id: "spidol-pcb", kategori: "pcb", ikon: "pcb",
      nama: "Spidol permanen PCB", spesifikasi: "Tahan air, ujung halus untuk jalur",
      satuan: "pcs", harga: 7500 },
    { id: "breadboard-830", kategori: "pcb", ikon: "breadboard", populer: true,
      nama: "Breadboard 830 titik", spesifikasi: "Dua rel daya, lubang 2,54 mm",
      satuan: "pcs", harga: 19000 },
    { id: "box-project", kategori: "pcb", ikon: "pcb",
      nama: "Box project plastik", spesifikasi: "Ukuran kecil, tutup sekrup, ± 10 × 6 cm",
      satuan: "pcs", harga: 13000 },
    { id: "jumper-mm", kategori: "pcb", ikon: "cable", populer: true,
      nama: "Kabel jumper male–male", spesifikasi: "Panjang 20 cm, 1 bungkus 40 kabel",
      satuan: "40 pcs", harga: 13000 },

    /* ---- Baterai ---- */
    { id: "baterai-9v", kategori: "daya", ikon: "battery",
      nama: "Baterai 9 V", spesifikasi: "Alkaline, konektor snap",
      satuan: "pcs", harga: 10000 },
    { id: "baterai-aa", kategori: "daya", ikon: "battery",
      nama: "Baterai AA", spesifikasi: "Alkaline, dijual 2 buah",
      satuan: "2 pcs", harga: 6500 },
    { id: "liion-18650", kategori: "daya", ikon: "battery",
      nama: "Baterai Li-ion 18650", spesifikasi: "3,7 V, 2.000–2.600 mAh, tanpa PCB proteksi",
      satuan: "pcs", harga: 25000 },

    /* ---- Mikrokontroler ---- */
    { id: "arduino-uno", kategori: "mcu", ikon: "mcu",
      nama: "Arduino Uno R3", spesifikasi: "Kompatibel, CH340, pin header terpasang",
      satuan: "pcs", harga: 85000, dp: true },
    { id: "arduino-nano", kategori: "mcu", ikon: "mcu",
      nama: "Arduino Nano", spesifikasi: "Kompatibel, CH340, sudah disolder header",
      satuan: "pcs", harga: 47000, dp: true },
    { id: "esp32-devkit", kategori: "mcu", ikon: "mcu", populer: true,
      nama: "ESP32 DevKit", spesifikasi: "WROOM-32, 30 pin, Wi-Fi + Bluetooth",
      satuan: "pcs", harga: 70000, dp: true },
    { id: "kabel-usb", kategori: "mcu", ikon: "usb",
      nama: "Kabel USB data", spesifikasi: "Type-B, Mini, Micro, atau Type-C, panjang 1 m",
      satuan: "pcs", harga: 10000 }
  ],

  bundling: [
    {
      id: "paket-gerbang-logika",
      nama: "Paket Gerbang Logika",
      untuk: "Praktikum sistem digital",
      harga: 50000,
      isi: [
        { id: "breadboard-830", qty: 1 },
        { id: "jumper-mm", qty: 1 },
        { id: "ic-74hc04", qty: 1 },
        { id: "ic-74hc08", qty: 1 },
        { id: "ic-74hc32", qty: 1 },
        { id: "led-5mm", qty: 1 },
        { id: "resistor-14w", qty: 1 }
      ]
    },
    {
      id: "paket-etching-pcb",
      nama: "Paket Etching PCB",
      untuk: "Membuat PCB sendiri",
      harga: 25000,
      isi: [
        { id: "pcb-polos", qty: 1 },
        { id: "fecl3", qty: 1 },
        { id: "spidol-pcb", qty: 1 }
      ]
    },
    {
      id: "paket-starter-arduino",
      nama: "Paket Starter Arduino",
      untuk: "Belajar dan tugas mikrokontroler",
      harga: 122000,
      unggulan: true,
      isi: [
        { id: "arduino-uno", qty: 1 },
        { id: "kabel-usb", qty: 1 },
        { id: "breadboard-830", qty: 1 },
        { id: "jumper-mm", qty: 1 },
        { id: "led-5mm", qty: 1 },
        { id: "resistor-14w", qty: 1 }
      ]
    },
    {
      id: "paket-iot-esp32",
      nama: "Paket IoT ESP32",
      untuk: "Proyek IoT sederhana",
      harga: 103000,
      isi: [
        { id: "esp32-devkit", qty: 1 },
        { id: "kabel-usb", qty: 1 },
        { id: "breadboard-830", qty: 1 },
        { id: "jumper-mm", qty: 1 }
      ]
    },
    {
      id: "paket-rf-dasar",
      nama: "Paket RF Dasar",
      untuk: "Praktikum saluran transmisi",
      harga: 19000,
      isi: [
        { id: "sma-male-rg58", qty: 1 },
        { id: "sma-female-panel", qty: 1 },
        { id: "rg58", qty: 1 }
      ]
    }
  ]
};

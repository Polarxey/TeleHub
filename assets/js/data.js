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
    { id: "logika", nama: "IC GATE",           singkat: "GATE" },
    { id: "pcb",    nama: "PCB & prototyping", singkat: "PCB" },
    { id: "daya",   nama: "Baterai",          singkat: "Baterai" },
    { id: "mcu",    nama: "Mikrokontroler",   singkat: "Mikro" },
    { id: "semi",   nama: "Semikonduktor",    singkat: "Semi" }
  ],

  produk: [
    /* ---- Konektor & RF ---- */
    { id: "sma-female-panel", foto: "assets/img/produk/sma-female-panel.jpg", kategori: "rf", nama: "Konektor SMA female 50 Ω", spesifikasi: "Panel mount, flange 4 lubang, PTFE",
      satuan: "pcs", harga: 6500 },
    { id: "sma-male-rg58", foto: "assets/img/produk/sma-male-rg58.jpg", kategori: "rf", nama: "Konektor SMA male 50 Ω", spesifikasi: "Crimp untuk kabel RG58",
      satuan: "pcs", harga: 7500 },
    { id: "rg58", foto: "assets/img/produk/rg58.jpg", kategori: "rf", nama: "Kabel koaksial RG58 50 Ω", spesifikasi: "Dijual per meter, potong sesuai pesanan",
      satuan: "meter", harga: 6500 },

    /* ---- Komponen pasif ---- */
    { id: "resistor-14w", foto: "assets/img/produk/resistor-14w.jpg", kategori: "pasif",
      nama: "Resistor 1/4 W", spesifikasi: "Nilai bebas, 1 Ω–1 MΩ, toleransi 5%",
      satuan: "10 pcs", harga: 1500 },
    { id: "kapasitor-keramik", foto: "assets/img/produk/kapasitor-keramik.jpg", kategori: "pasif", nama: "Kapasitor keramik", spesifikasi: "Nilai bebas, 10 pF–100 nF",
      satuan: "10 pcs", harga: 2500 },
    { id: "elco-100uf", foto: "assets/img/produk/elco-100uf.jpg", kategori: "pasif", nama: "Kapasitor elektrolit 100 µF", spesifikasi: "16 V, radial, polar",
      satuan: "pcs", harga: 1000 },
    { id: "led-5mm", foto: "assets/img/produk/led-5mm.jpg", kategori: "pasif",
      nama: "LED 5 mm", spesifikasi: "Warna campur: merah, hijau, kuning, biru",
      satuan: "10 pcs", harga: 4000 },

    /* ---- IC logika ---- */
    { id: "ic-74hc04", foto: "assets/img/produk/ic-74hc04.jpg", kategori: "logika", nama: "IC 74HC04", spesifikasi: "Heksa inverter (gerbang NOT), DIP-14",
      satuan: "pcs", harga: 5500 },
    { id: "ic-74hc08", foto: "assets/img/produk/ic-74hc08.jpg", kategori: "logika",
      nama: "IC 74HC08", spesifikasi: "Quad 2-input AND, DIP-14",
      satuan: "pcs", harga: 5500 },
    { id: "ic-74hc32", foto: "assets/img/produk/ic-74hc32.jpg", kategori: "logika", nama: "IC 74HC32", spesifikasi: "Quad 2-input OR, DIP-14",
      satuan: "pcs", harga: 5500 },

    /* ---- PCB & prototyping ---- */
    { id: "fecl3", foto: "assets/img/produk/fecl3.jpg", kategori: "pcb", nama: "Bubuk etching FeCl₃", spesifikasi: "Ferric chloride, bungkus 100 g",
      satuan: "bungkus", harga: 10000 },
    { id: "pcb-polos", kategori: "pcb", nama: "PCB polos 10 × 10 cm", spesifikasi: "Pertinax single side, tebal 1,6 mm",
      satuan: "lembar", harga: 10000 },
    { id: "spidol-pcb", foto: "assets/img/produk/spidol-pcb.jpg", kategori: "pcb", nama: "Spidol permanen PCB", spesifikasi: "Tahan air, ujung halus untuk jalur",
      satuan: "pcs", harga: 7500 },
    { id: "breadboard-830", foto: "assets/img/produk/breadboard-830.jpg", kategori: "pcb",
      nama: "Breadboard 830 titik", spesifikasi: "Dua rel daya, lubang 2,54 mm",
      satuan: "pcs", harga: 19000 },
    { id: "box-project", kategori: "pcb", nama: "Box project plastik", spesifikasi: "Ukuran kecil, tutup sekrup, ± 10 × 6 cm",
      satuan: "pcs", harga: 13000 },
    { id: "jumper-mm", foto: "assets/img/produk/jumper-mm.jpg", kategori: "pcb",
      nama: "Kabel jumper male–male", spesifikasi: "Panjang 20 cm, 1 bungkus 40 kabel",
      satuan: "40 pcs", harga: 13000 },

    /* ---- Baterai ---- */
    { id: "baterai-9v", foto: "assets/img/produk/baterai-9v.jpg", kategori: "daya", nama: "Baterai 9 V", spesifikasi: "Alkaline, konektor snap",
      satuan: "pcs", harga: 10000 },
    { id: "baterai-aa", foto: "assets/img/produk/baterai-aa.jpg", kategori: "daya", nama: "Baterai AA", spesifikasi: "Alkaline, dijual 2 buah",
      satuan: "2 pcs", harga: 6500 },
    { id: "liion-18650", foto: "assets/img/produk/liion-18650.jpg", kategori: "daya", nama: "Baterai Li-ion 18650", spesifikasi: "3,7 V, 2.000–2.600 mAh, tanpa PCB proteksi",
      satuan: "pcs", harga: 25000 },

    /* ---- Mikrokontroler ---- */
    { id: "arduino-uno", foto: "assets/img/produk/arduino-uno.jpg", kategori: "mcu", nama: "Arduino Uno R3", spesifikasi: "Kompatibel, CH340, pin header terpasang",
      satuan: "pcs", harga: 85000, dp: true },
    { id: "arduino-nano", foto: "assets/img/produk/arduino-nano.jpg", kategori: "mcu", nama: "Arduino Nano", spesifikasi: "Kompatibel, CH340, sudah disolder header",
      satuan: "pcs", harga: 47000, dp: true },
    { id: "esp32-devkit", foto: "assets/img/produk/esp32-devkit.jpg", kategori: "mcu",
      nama: "ESP32 DevKit", spesifikasi: "WROOM-32, 30 pin, Wi-Fi + Bluetooth",
      satuan: "pcs", harga: 70000, dp: true },
    { id: "kabel-usb", foto: "assets/img/produk/kabel-usb.jpg", kategori: "mcu", nama: "Kabel USB data", spesifikasi: "Type-B, Mini, Micro, atau Type-C, panjang 1 m",
      satuan: "pcs", harga: 10000 },

    /* ---- Tambahan: yang paling sering dicari di toko komponen ---- */
    { id: "jumper-ff", foto: "assets/img/produk/jumper-ff.jpg", kategori: "pcb", nama: "Kabel jumper female–female", spesifikasi: "Panjang 20 cm, 1 bungkus 40 kabel",
      satuan: "40 pcs", harga: 13000 },
    { id: "jumper-mf", foto: "assets/img/produk/jumper-mf.jpg", kategori: "pcb", nama: "Kabel jumper male–female", spesifikasi: "Panjang 20 cm, 1 bungkus 40 kabel",
      satuan: "40 pcs", harga: 13000 },
    { id: "header-pin", foto: "assets/img/produk/header-pin.jpg", kategori: "pcb", nama: "Header pin male 2,54 mm", spesifikasi: "Satu strip 40 pin, mudah dipotong",
      satuan: "strip", harga: 5000 },
    { id: "timah-solder", foto: "assets/img/produk/timah-solder.jpg", kategori: "pcb", nama: "Timah solder 0,8 mm", spesifikasi: "SN60/Pb40, gulungan 50 g",
      satuan: "gulungan", harga: 25000 },
    { id: "potensio-10k", foto: "assets/img/produk/potensio-10k.jpg", kategori: "pasif", nama: "Potensiometer 10 kΩ", spesifikasi: "Linear, poros 6 mm, dengan mur",
      satuan: "pcs", harga: 4000 },
    { id: "push-button", foto: "assets/img/produk/push-button.jpg", kategori: "pasif", nama: "Push button 12 mm", spesifikasi: "Tactile, 4 kaki, tutup logam",
      satuan: "pcs", harga: 1000 },
    { id: "transistor-bc547", foto: "assets/img/produk/transistor-bc547.jpg", kategori: "semi", nama: "Transistor BC547", spesifikasi: "NPN, TO-92, 45 V 100 mA",
      satuan: "pcs", harga: 1500 },
    { id: "dioda-1n4007", foto: "assets/img/produk/dioda-1n4007.jpg", kategori: "semi", nama: "Dioda 1N4007", spesifikasi: "1 A 1000 V, DO-41",
      satuan: "pcs", harga: 1000 }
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

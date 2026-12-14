#!/usr/bin/env python3
# =====================================================================
#  TeleHub Student — pemeriksa data katalog
#  Jalankan dari folder Telehub:   python tools/check_data.py
#
#  Yang diperiksa:
#   - setiap barang punya id unik, kategori yang dikenal, dan harga > 0
#   - setiap paket hanya berisi barang yang ada di katalog
#   - harga paket memang lebih murah daripada jumlah harga satuannya
#   - nomor WhatsApp sudah diisi dan formatnya benar
#  Keluar dengan kode 1 kalau ada kesalahan (bisa dipakai di CI).
# =====================================================================
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "js" / "data.js"

WAJIB_BARANG = ("id", "nama", "spesifikasi", "kategori", "satuan", "harga")
WAJIB_PAKET = ("id", "nama", "untuk", "harga", "isi")


def baca():
    """Ubah objek JS di data.js menjadi dict Python.

    File ini sengaja ditulis sebagai objek JavaScript supaya bisa diberi
    komentar, jadi tanda kutip pada nama kunci ditambahkan lebih dulu.
    """
    src = DATA.read_text(encoding="utf-8")
    src = re.sub(r"/\*.*?\*/", "", src, flags=re.S)
    src = re.sub(r"(?m)^\s*//.*$", "", src)
    awal, akhir = src.index("{"), src.rindex("}")
    badan = src[awal:akhir + 1]
    badan = re.sub(r'([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:', r'\1"\2":', badan)
    return json.loads(badan)


def main():
    galat, saran = [], []

    if not DATA.exists():
        print(f"GAGAL: {DATA} tidak ditemukan")
        return 1

    try:
        d = baca()
    except json.JSONDecodeError as e:
        print(f"GAGAL: data.js tidak bisa dibaca sebagai objek data — {e}")
        return 1

    for k in ("toko", "kategori", "produk", "bundling"):
        if k not in d:
            galat.append(f"kunci utama '{k}' tidak ada")

    if galat:
        for g in galat:
            print("GAGAL ·", g)
        return 1

    toko, kategori, produk, bundling = d["toko"], d["kategori"], d["produk"], d["bundling"]

    # ---------- toko ----------
    print("TOKO")
    for k in ("nama", "wa", "jam", "lokasi", "diperbarui"):
        if not str(toko.get(k, "")).strip():
            galat.append(f"toko.{k} masih kosong")
    wa = str(toko.get("wa", ""))
    angka = re.sub(r"\D", "", wa)
    if "X" in wa.upper() or "x" in wa:
        saran.append("toko.wa masih placeholder — ganti dengan nomor admin asli")
    elif not re.fullmatch(r"62\d{8,14}", angka):
        galat.append(f"toko.wa '{wa}' tidak sesuai format: 62 lalu 8–14 angka, tanpa + dan spasi")
    wa_siap = bool(re.fullmatch(r"62\d{8,14}", angka)) and "X" not in wa.upper()
    print(f"  nama    : {toko.get('nama')}")
    print(f"  wa      : {wa}  ({'siap' if wa_siap else 'BELUM SIAP'})")
    print(f"  titik   : {len(toko.get('titikTemu', []))} pilihan")

    # ---------- kategori ----------
    kat_id = [k.get("id") for k in kategori]
    if len(set(kat_id)) != len(kat_id):
        galat.append("ada id kategori yang dipakai dua kali")
    print(f"\nKATEGORI ({len(kategori)})  " + ", ".join(kat_id))

    # ---------- produk ----------
    print(f"\nBARANG ({len(produk)})")
    print(f"  {'id':<22}{'harga':>9}  {'satuan':<10}kategori")
    terpakai = set()
    for p in produk:
        for k in WAJIB_BARANG:
            if p.get(k) in (None, ""):
                galat.append(f"barang '{p.get('id', '?')}' belum punya field {k}")
        if p.get("kategori") not in kat_id:
            galat.append(f"barang '{p.get('id')}' memakai kategori tak dikenal: {p.get('kategori')}")
        h = p.get("harga")
        if not isinstance(h, int) or h <= 0:
            galat.append(f"barang '{p.get('id')}' harganya bukan bilangan bulat positif: {h!r}")
        if isinstance(h, int):
            print(f"  {p.get('id', '?'):<22}{h:>9,}  {p.get('satuan', ''):<10}{p.get('kategori')}".replace(",", "."))
        if p.get("dp"):
            terpakai.add("dp")

    id_produk = [p.get("id") for p in produk]

    # foto opsional: kalau diisi, filenya harus benar-benar ada
    def cek_foto(obj, label):
        f = obj.get("foto")
        if not f:
            return
        if not isinstance(f, str) or not f.startswith("assets/img/"):
            galat.append(f"{label} '{obj.get('id')}': foto harus berupa path 'assets/img/...' — sekarang {f!r}")
            return
        if not (ROOT / f).is_file():
            galat.append(f"{label} '{obj.get('id')}': file foto tidak ada — {f}")

    for p in produk:
        cek_foto(p, "barang")
    if len(set(id_produk)) != len(id_produk):
        galat.append("ada id barang yang dipakai dua kali")

    # ---------- paket ----------
    print(f"\nPAKET BUNDLING ({len(bundling)})")
    id_paket = [b.get("id") for b in bundling]
    if len(set(id_paket)) != len(id_paket):
        galat.append("ada id paket yang dipakai dua kali")
    bentrok = set(id_produk) & set(id_paket)
    if bentrok:
        galat.append("id dipakai barang sekaligus paket: " + ", ".join(sorted(bentrok)))

    peta = {p.get("id"): p for p in produk}
    for b in bundling:
        for k in WAJIB_PAKET:
            if b.get(k) in (None, "", []):
                galat.append(f"paket '{b.get('id', '?')}' belum punya field {k}")
        satuan = 0
        for it in b.get("isi", []):
            ref, qty = it.get("id"), it.get("qty", 1)
            if ref not in peta:
                galat.append(f"paket '{b.get('id')}' memuat barang tak dikenal: {ref}")
                continue
            if not isinstance(qty, int) or qty < 1:
                galat.append(f"paket '{b.get('id')}' memakai qty aneh untuk {ref}: {qty!r}")
                continue
            satuan += peta[ref]["harga"] * qty
            terpakai.add(ref)
        harga = b.get("harga")
        if not isinstance(harga, int) or harga <= 0:
            galat.append(f"paket '{b.get('id')}' harganya bukan bilangan bulat positif")
            continue
        if harga >= satuan:
            galat.append(
                f"paket '{b.get('id')}' tidak lebih murah dari harga satuan "
                f"({harga:,} vs {satuan:,})".replace(",", ".")
            )
        cek_foto(b, "paket")
        hemat = satuan - harga
        print(f"  {b.get('id'):<24}{harga:>9,}  satuan {satuan:>9,}  hemat {hemat:>7,} ({hemat * 100 // satuan}%)"
              .replace(",", "."))

    tak_terpakai = [p["id"] for p in produk if p["id"] not in terpakai and not p.get("dp")]
    if tak_terpakai:
        saran.append("barang di luar semua paket: " + ", ".join(tak_terpakai))

    # ---------- ringkasan ----------
    harga_semua = [p["harga"] for p in produk if isinstance(p.get("harga"), int)]
    if harga_semua:
        print(f"\nRINGKASAN: {len(produk)} barang, {len(bundling)} paket, "
              f"{len(kategori)} kategori")
        print(f"  harga barang Rp{min(harga_semua):,} – Rp{max(harga_semua):,}".replace(",", "."))

    print()
    for s in saran:
        print("SARAN ·", s)
    for g in galat:
        print("GAGAL ·", g)
    print(f"\nHASIL: {'LULUS' if not galat else f'{len(galat)} kesalahan'} "
          f"({len(saran)} saran)")
    return 1 if galat else 0


if __name__ == "__main__":
    sys.exit(main())

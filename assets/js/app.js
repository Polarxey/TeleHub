/* =====================================================================
   TeleHub Student — app.js
   Tanpa framework, tanpa server. Data dari assets/js/data.js
   ===================================================================== */
(function () {
  "use strict";

  var D = window.TELEHUB;
  if (!D) { console.error("data.js tidak termuat"); return; }
  var TOKO = D.toko;

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rp = function (n) { return "Rp" + n.toLocaleString("id-ID"); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  };
  var icon = function (name) { return ICONS[name] || ICONS.resistor; };

  /* ---------- ikon garis, satu ketebalan ---------- */
  var S = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var E = "</svg>";
  var ICONS = {
    coax: S +
      '<circle cx="24" cy="24" r="14.5"/><circle cx="24" cy="24" r="7"/><circle cx="24" cy="24" r="1.9" fill="currentColor" stroke="none"/>' +
      '<path d="M24 9.5V5M24 43v-4.5M9.5 24H5M43 24h-4.5"/>' + E,
    resistor: S +
      '<rect x="12" y="16" width="24" height="16" rx="2"/><path d="M4 24h8M36 24h8M18 16v16M22 16v16M28 16v16"/>' + E,
    cap: S + '<path d="M4 24h13M31 24h13"/><path d="M17 12v24M31 12v24"/>' + E,
    led: S +
      '<path d="M4 24h10M34 24h10"/><path d="M14 13.5v21L33 24z"/><path d="M33 13.5v21"/>' +
      '<path d="M36 11l5-4M40.5 15.5l5-4"/>' + E,
    ic: S +
      '<rect x="12" y="13" width="24" height="22" rx="2"/><path d="M18 5v8M24 5v8M30 5v8M18 35v8M24 35v8M30 35v8"/>' +
      '<path d="M12 19h4"/>' + E,
    pcb: S +
      '<rect x="7" y="9" width="34" height="30" rx="2"/><path d="M12 15h9v8h7M28 39V27h8"/>' +
      '<circle cx="12" cy="15" r="1.7" fill="currentColor" stroke="none"/>' +
      '<circle cx="28" cy="23" r="1.7" fill="currentColor" stroke="none"/>' +
      '<circle cx="36" cy="27" r="1.7" fill="currentColor" stroke="none"/>' + E,
    breadboard: S +
      '<rect x="5" y="12" width="38" height="24" rx="2"/><path d="M5 18.5h38M5 29.5h38" stroke-dasharray="2 2.6"/>' +
      '<path d="M24 12v24"/>' + E,
    battery: S +
      '<rect x="8" y="14" width="26" height="20" rx="2"/><path d="M34 20h5v8h-5"/>' +
      '<path d="M15 24h8M19 20v8"/>' + E,
    mcu: S +
      '<rect x="6" y="10" width="36" height="28" rx="2"/><rect x="16" y="18" width="16" height="12" rx="1"/>' +
      '<path d="M6 17h6M6 24h6M6 31h6M36 17h6M36 24h6M36 31h6"/>' + E,
    usb: S +
      '<rect x="6" y="16" width="21" height="16" rx="2"/><path d="M11 21h4v6h-4zM18 21h4v6h-4z"/>' +
      '<path d="M27 24h7a6 6 0 0 0 6-6v-3"/>' + E,
    cable: S +
      '<path d="M5 24c5.5 0 5.5-9 11-9s5.5 18 11 18 5.5-9 11-9"/>' +
      '<path d="M5 19v10M43 19v10"/>' + E
  };

  /* ---------- index ---------- */
  var produkById = {};
  D.produk.forEach(function (p, i) { p._i = i; produkById[p.id] = p; });

  var bundlingById = {};
  D.bundling.forEach(function (b) {
    var satuan = b.isi.reduce(function (sum, it) {
      var p = produkById[it.id];
      return sum + (p ? p.harga * it.qty : 0);
    }, 0);
    b._satuan = satuan;
    b._hemat = satuan - b.harga;
    bundleById(b);
  });
  function bundleById(b) { bundlingById[b.id] = b; }

  // satu katalog gabungan: barang + paket, supaya keranjang bisa memuat keduanya
  var itemById = {};
  D.produk.forEach(function (p) {
    itemById[p.id] = { id: p.id, nama: p.nama, satuan: p.satuan, harga: p.harga, jenis: "produk", kategori: p.kategori };
  });
  D.bundling.forEach(function (b) {
    itemById[b.id] = { id: b.id, nama: b.nama, satuan: "paket", harga: b.harga, jenis: "paket", kategori: "paket" };
  });
  function item(id) { return itemById[id]; }

  /* ---------- keranjang ---------- */
  var KEY = "telehub.order.v1";
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { cart = {}; }
  // buang sisa data lama yang barangnya sudah tidak ada
  Object.keys(cart).forEach(function (id) {
    var n = parseInt(cart[id], 10);
    if (!itemById[id] || !isFinite(n) || n < 1) delete cart[id]; else cart[id] = Math.min(n, 99);
  });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function count() { return Object.keys(cart).reduce(function (s, id) { return s + cart[id]; }, 0); }
  function total() { return Object.keys(cart).reduce(function (s, id) { return s + item(id).harga * cart[id]; }, 0); }
  function setQty(id, n) {
    if (n < 1) delete cart[id]; else cart[id] = Math.min(n, 99);
    save(); paint();
  }
  function add(id, qty) {
    if (!itemById[id]) return;
    setQty(id, (cart[id] || 0) + (qty || 1));
    toast(item(id).nama + " masuk keranjang");
    bump();
  }

  /* ---------- katalog ---------- */
  var state = { cat: "all", q: "", sort: "katalog" };
  var grid = $("[data-grid]");
  var emptyEl = $("[data-empty]");
  var statusEl = $("[data-status]");

  function match(p) {
    if (state.cat !== "all" && p.kategori !== state.cat) return false;
    if (!state.q) return true;
    var kat = (D.kategori.filter(function (k) { return k.id === p.kategori; })[0] || {}).nama || "";
    var hay = (p.nama + " " + p.spesifikasi + " " + kat + " " + p.satuan).toLowerCase();
    return state.q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
  }

  function sorted(list) {
    var out = list.slice();
    if (state.sort === "murah") out.sort(function (a, b) { return a.harga - b.harga; });
    else if (state.sort === "mahal") out.sort(function (a, b) { return b.harga - a.harga; });
    else if (state.sort === "nama") out.sort(function (a, b) { return a.nama.localeCompare(b.nama, "id"); });
    else out.sort(function (a, b) { return a._i - b._i; });
    return out;
  }

  function ctlHTML(id) {
    var n = cart[id] || 0;
    if (!n) {
      return '<button class="add" type="button" data-add="' + id + '">Tambah' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>';
    }
    return '<div class="qty" role="group" aria-label="Jumlah">' +
      '<button type="button" data-dec="' + id + '" aria-label="Kurangi jumlah"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14"/></svg></button>' +
      '<span aria-live="polite">' + n + '</span>' +
      '<button type="button" data-inc="' + id + '" aria-label="Tambah jumlah"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>' +
      '</div>';
  }

  function cardHTML(p) {
    var kat = (D.kategori.filter(function (k) { return k.id === p.kategori; })[0] || {}).nama || "";
    var badges = "";
    if (p.populer) badges += '<span class="card__badge">Paling dicari</span>';
    if (p.dp) badges += '<span class="card__badge card__badge--dp">Perlu DP</span>';
    return '<article class="card' + (cart[p.id] ? " is-in" : "") + '" data-card="' + p.id + '">' +
      '<div class="card__top">' +
        '<span class="card__icon">' + icon(p.ikon) + "</span>" +
        '<span class="card__cat">' + esc(kat) + "</span>" +
      "</div>" +
      '<h3 class="card__name">' + esc(p.nama) + "</h3>" +
      '<p class="card__spec">' + esc(p.spesifikasi) + "</p>" +
      (badges ? '<div class="card__badges">' + badges + "</div>" : "") +
      '<div class="card__foot">' +
        "<div><span class=\"price\"><small>Rp</small>" + (p.harga.toLocaleString("id-ID")) + "</span>" +
        '<span class="price__unit">per ' + esc(p.satuan) + "</span></div>" +
        '<div data-ctl="' + p.id + '">' + ctlHTML(p.id) + "</div>" +
      "</div>" +
    "</article>";
  }

  function renderCatalog() {
    var list = sorted(D.produk.filter(match));
    grid.innerHTML = list.map(cardHTML).join("");
    emptyEl.hidden = list.length > 0;
    statusEl.textContent = list.length + " barang ditampilkan" + (state.q ? ' untuk pencarian "' + state.q + '"' : "");
    $$("[data-card]").forEach(function (el) {
      el.classList.toggle("is-in", !!cart[el.getAttribute("data-card")]);
    });
  }

  function renderChips() {
    var box = $(".chips");
    D.kategori.forEach(function (k) {
      var n = D.produk.filter(function (p) { return p.kategori === k.id; }).length;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.setAttribute("data-cat", k.id);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="chip__long">' + esc(k.nama) + '</span>' +
        '<span class="chip__short">' + esc(k.singkat || k.nama) + "</span>" +
        ' <span class="chip__n">' + n + "</span>";
      box.appendChild(b);
    });
    var all = $('[data-cat="all"] .chip__n');
    if (all) all.textContent = D.produk.length;
  }

  /* ---------- paket bundling ---------- */
  function renderBundles() {
    var box = $("[data-bundles]");
    box.innerHTML = D.bundling.map(function (b, bi) {
      var wide = bi === D.bundling.length - 1 ? " bundle--wide" : "";
      var isi = b.isi.map(function (it) {
        var p = produkById[it.id];
        if (!p) return "";
        return "<li><span>" + esc(p.nama) + "</span><span>" + (it.qty > 1 ? "×" + it.qty : "") + "</span></li>";
      }).join("");
      var pct = Math.round((b._hemat / b._satuan) * 100);
      return '<article class="bundle' + (b.unggulan ? " bundle--top" : "") + wide + (cart[b.id] ? " is-in" : "") + '" data-bundle="' + b.id + '">' +
        (b.unggulan ? '<span class="bundle__flag">Paling lengkap</span>' : "") +
        '<p class="bundle__for">' + esc(b.untuk) + "</p>" +
        "<h3>" + esc(b.nama) + "</h3>" +
        '<ul class="bundle__isi">' + isi + "</ul>" +
        '<div class="bundle__foot">' +
          '<div class="bundle__prices">' +
            '<span class="bundle__now"><small>Rp</small>' + b.harga.toLocaleString("id-ID") + "</span>" +
            '<span class="bundle__was">' + rp(b._satuan) + "</span>" +
          "</div>" +
          '<span class="bundle__save">Hemat ' + rp(b._hemat) + " · " + pct + "%</span>" +
          '<div data-ctl="' + b.id + '">' + ctlHTML(b.id) + "</div>" +
        "</div>" +
      "</article>";
    }).join("");
  }

  /* ---------- keranjang: tampilan ---------- */
  var listEl = $("[data-cart-items]");
  var emptyCartEl = $("[data-cart-empty]");
  var totalEl = $("[data-total]");
  var totalFabEl = $("[data-total-fab]");
  var sendBtn = $("[data-send]");
  var copyBtn = $("[data-copy]");

  function renderCart() {
    var ids = Object.keys(cart);
    emptyCartEl.hidden = ids.length > 0;
    listEl.innerHTML = ids.map(function (id) {
      var it = item(id), n = cart[id];
      return "<li>" +
        '<div><p class="tray__item-name">' + esc(it.nama) + "</p>" +
          '<p class="tray__item-meta">' + esc(it.satuan) + (it.jenis === "paket" && it.satuan !== "paket" ? " · paket" : "") + "</p></div>" +
        '<div class="tray__item-price">' + rp(it.harga * n) + "</div>" +
        '<div class="tray__item-ctl">' +
          '<div class="qty" role="group" aria-label="Jumlah ' + esc(it.nama) + '">' +
            '<button type="button" data-dec="' + id + '" aria-label="Kurangi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14"/></svg></button>' +
            "<span>" + n + "</span>" +
            '<button type="button" data-inc="' + id + '" aria-label="Tambah"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>' +
          "</div>" +
          '<button class="tray__remove" type="button" data-remove="' + id + '">Hapus</button>' +
        "</div>" +
      "</li>";
    }).join("");
    totalEl.textContent = rp(total());
    totalFabEl.textContent = rp(total());
    sendBtn.disabled = ids.length === 0;
    copyBtn.disabled = ids.length === 0;
    var n = count();
    $$("[data-count]").forEach(function (el) { el.textContent = n; el.classList.toggle("is-zero", n === 0); });
  }

  function paint() {
    renderCatalog();
    renderBundles();
    renderCart();
  }

  /* ---------- animasi kecil pada lencana ---------- */
  function bump() {
    $$("[data-count]").forEach(function (el) {
      el.classList.add("is-hot");
      setTimeout(function () { el.classList.remove("is-hot"); }, 420);
    });
  }

  var toastTimer;
  function toast(msg) {
    var t = $("[data-toast]");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 2600);
  }

  /* ---------- pesan WhatsApp ---------- */
  function waNumber() { return String(TOKO.wa || "").replace(/[^\d]/g, ""); }
  function waReady() {
    var n = waNumber();
    return n.length >= 10 && n.indexOf("X") === -1 && /^62\d{8,14}$/.test(n);
  }

  function qtyText(it, n) {
    // satuan seperti "10 pcs" atau "40 pcs" adalah satu bungkus, bukan 1 buah
    return /^\d/.test(it.satuan) ? n + " × " + it.satuan : n + " " + it.satuan;
  }

  function message(opts) {
    var nama = (opts && opts.nama) || "(nama belum diisi)";
    var temu = (opts && opts.temu) || TOKO.titikTemu[0];
    var catatan = (opts && opts.catatan) || "";
    var now = new Date();
    var jam = now.toLocaleString("id-ID", { day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" });

    var lines = ["*PESANAN TELEHUB STUDENT*", "Dibuat " + jam, ""];
    lines.push("Nama / kelas: " + nama);
    lines.push("Titik temu: " + temu);
    lines.push("");
    Object.keys(cart).forEach(function (id, i) {
      var it = item(id), n = cart[id];
      lines.push((i + 1) + ". " + it.nama + " — " + qtyText(it, n) + " · " + rp(it.harga) + " = " + rp(it.harga * n));
    });
    lines.push("");
    lines.push("*Perkiraan total: " + rp(total()) + "*");
    if (catatan) { lines.push(""); lines.push("Catatan: " + catatan); }
    lines.push("");
    lines.push("Mohon dicek stok dan harga finalnya. Terima kasih.");
    return lines.join("\n");
  }

  function readForm() {
    return {
      nama: ($("#nama").value || "").trim(),
      temu: $("#temu").value,
      catatan: ($("#catatan").value || "").trim()
    };
  }

  function openWa(text) {
    window.open("https://wa.me/" + waNumber() + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  }

  /* ---------- form ---------- */
  function initForm() {
    var sel = $("#temu");
    TOKO.titikTemu.forEach(function (t) {
      var o = document.createElement("option");
      o.value = t; o.textContent = t;
      sel.appendChild(o);
    });

    var nama = $("#nama");
    nama.addEventListener("input", function () {
      if (nama.value.trim()) {
        nama.closest(".field").classList.remove("has-err");
        $('[data-err="nama"]').hidden = true;
      }
    });

    sendBtn.addEventListener("click", function () {
      if (!count()) return;
      var f = readForm();
      if (!f.nama) {
        nama.closest(".field").classList.add("has-err");
        $('[data-err="nama"]').hidden = false;
        nama.focus();
        return;
      }
      if (!waReady()) {
        toast("Pengiriman WhatsApp belum aktif. Pakai “Salin daftar pesanan” lalu kirim ke admin.");
        return;
      }
      openWa(message(f));
      toast("Pesanan dibuka di WhatsApp. Tekan kirim di sana.");
    });

    // Enter di kolom nama / titik temu = kirim, tapi Enter di catatan tetap baris baru
    $("[data-order-form]").addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
        e.preventDefault();
        sendBtn.click();
      }
    });

    copyBtn.addEventListener("click", function () {
      if (!count()) return;
      var text = message(readForm());
      var done = function () { toast("Daftar pesanan disalin"); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
      } else { fallbackCopy(text, done); }
    });
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { toast("Gagal menyalin. Salin manual dari kotak pesan."); }
    document.body.removeChild(ta);
  }

  /* ---------- laci keranjang ---------- */
  var tray = $("#tray");
  var scrim = $("[data-scrim]");
  var fab = $(".tray-fab");
  var lastFocus = null;
  var isOpen = false;

  function openTray() {
    if (isOpen) return;
    lastFocus = document.activeElement;
    isOpen = true;
    tray.classList.add("is-open");
    tray.setAttribute("aria-hidden", "false");
    scrim.hidden = false;
    requestAnimationFrame(function () { scrim.classList.add("is-on"); });
    document.documentElement.style.overflow = "hidden";
    $$("[data-tray-toggle]").forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
    var close = $("[data-tray-close]");
    if (close) close.focus();
  }
  function closeTray() {
    if (!isOpen) return;
    isOpen = false;
    tray.classList.remove("is-open");
    tray.setAttribute("aria-hidden", "true");
    scrim.classList.remove("is-on");
    setTimeout(function () { scrim.hidden = true; }, 260);
    document.documentElement.style.overflow = "";
    $$("[data-tray-toggle]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener("keydown", function (e) {
    if (!isOpen) return;
    if (e.key === "Escape") { closeTray(); return; }
    if (e.key !== "Tab") return;
    var f = $$('button, a[href], input, select, textarea', tray).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- isi teks dari data ---------- */
  function fill() {
    $$("[data-jam]").forEach(function (el) { el.textContent = TOKO.jam; });
    $$("[data-lokasi]").forEach(function (el) { el.textContent = TOKO.lokasi; });
    $$("[data-update]").forEach(function (el) { el.textContent = TOKO.diperbarui; });

    if (!waReady()) {
      // jangan pernah menampilkan catatan internal di halaman publik
      console.warn("TeleHub: toko.wa belum diisi di assets/js/data.js — tombol WhatsApp dinonaktifkan.");
      $$("[data-wa]").forEach(function (a) {
        a.setAttribute("href", "#kontak");
      });
    } else {
      var href = "https://wa.me/" + waNumber() + "?text=" + encodeURIComponent("Halo TeleHub, saya mau tanya komponen.");
      $$("[data-wa]").forEach(function (a) { a.href = href; a.target = "_blank"; });
    }
  }

  /* ---------- event delegation ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-add],[data-inc],[data-dec],[data-remove],[data-cat],[data-reset],[data-tray-toggle],[data-tray-close],[data-scrim]");
    if (!t) return;
    if (t.hasAttribute("data-add")) { e.preventDefault(); add(t.getAttribute("data-add"), 1); return; }
    if (t.hasAttribute("data-inc")) { e.preventDefault(); setQty(t.getAttribute("data-inc"), (cart[t.getAttribute("data-inc")] || 0) + 1); return; }
    if (t.hasAttribute("data-dec")) { e.preventDefault(); setQty(t.getAttribute("data-dec"), (cart[t.getAttribute("data-dec")] || 0) - 1); return; }
    if (t.hasAttribute("data-remove")) { e.preventDefault(); setQty(t.getAttribute("data-remove"), 0); toast("Barang dihapus"); return; }
    if (t.hasAttribute("data-cat")) {
      e.preventDefault();
      state.cat = t.getAttribute("data-cat");
      $$(".chip").forEach(function (c) {
        var on = c.getAttribute("data-cat") === state.cat;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderCatalog();
      return;
    }
    if (t.hasAttribute("data-reset")) {
      e.preventDefault();
      state = { cat: "all", q: "", sort: "katalog" };
      $("#q").value = ""; $("#sort").value = "katalog";
      $$(".chip").forEach(function (c) {
        var on = c.getAttribute("data-cat") === "all";
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderCatalog();
      return;
    }
    if (t.hasAttribute("data-scrim")) { closeTray(); return; }
    if (t.hasAttribute("data-tray-close") && t.tagName === "A") { closeTray(); return; }
    if (t.hasAttribute("data-tray-toggle")) {
      e.preventDefault();
      isOpen ? closeTray() : openTray();
      return;
    }
    if (t.hasAttribute("data-tray-close")) { e.preventDefault(); closeTray(); }
  });

  var qTimer;
  $("#q").addEventListener("input", function (e) {
    clearTimeout(qTimer);
    var v = e.target.value;
    qTimer = setTimeout(function () { state.q = v.trim(); renderCatalog(); }, 120);
  });
  $("#sort").addEventListener("change", function (e) { state.sort = e.target.value; renderCatalog(); });

  /* ---------- penanda bagian aktif di navigasi ---------- */
  function initSpy() {
    var links = $$(".nav__links a");
    if (!("IntersectionObserver" in window) || !links.length) return;
    var map = {};
    var secs = [];
    links.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute("href"));
      if (sec) { map[sec.id] = a; secs.push(sec); }
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove("is-active"); l.removeAttribute("aria-current"); });
        var a = map[en.target.id];
        if (a) { a.classList.add("is-active"); a.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    secs.forEach(function (s) { io.observe(s); });
  }

  /* ---------- mulai ---------- */
  renderChips();
  fill();
  initForm();
  initSpy();
  paint();

  // tombol keranjang melayang hanya muncul kalau ada isi
  function syncFab() {
    var n = count();
    fab.classList.toggle("is-hidden", n === 0 || isOpen);
    document.body.classList.toggle("has-cart", n > 0);
  }
  var _paint = paint;
  paint = function () { _paint(); syncFab(); };
  syncFab();
})();

/* =====================================================================
   TeleHub Student — app.js
   Tanpa framework, tanpa server. Data dari assets/js/data.js
   ===================================================================== */
(function () {
  "use strict";

  var D = window.TELEHUB;
  if (!D) { console.error("data.js tidak termuat"); return; }
  var TOKO = D.toko;

  /* ---------- bantu ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rp = function (n) { return "Rp" + n.toLocaleString("id-ID"); };
  var num = function (n) { return n.toLocaleString("id-ID"); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  };

  /* ---------- indeks ---------- */
  var produkById = {};
  D.produk.forEach(function (p, i) { p._i = i; produkById[p.id] = p; });

  var bundlingById = {};
  D.bundling.forEach(function (b) {
    b._satuan = b.isi.reduce(function (sum, it) {
      var p = produkById[it.id];
      return sum + (p ? p.harga * it.qty : 0);
    }, 0);
    b._hemat = b._satuan - b.harga;
    bundlingById[b.id] = b;
  });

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

  // cegah satuan seperti "Ω" atau "W" jatuh sendirian di ujung baris
  function nm(s) {
    var nb = String.fromCharCode(160);
    return esc(s).replace(/ (Ω|W|V|mm|cm|mAh|pF|µF|kΩ)/g, nb + "$1");
  }

  /* ---------- kotak foto (kosong sampai ada file) ---------- */
  // Sampai foto asli tersedia, kotak diisi lambang POLBAN supaya tidak kosong.
  var FOTO_SEMENTARA = "assets/img/polban.png";
  function photoHTML(obj, cls, eager) {
    var src = obj.foto ? String(obj.foto) : "";
    if (src) {
      return '<div class="' + cls + '">' +
        '<img src="' + esc(src) + '" alt="' + esc(obj.nama) + '" loading="' + (eager ? "eager" : "lazy") +
        '" decoding="async" width="600" height="450">' +
        "</div>";
    }
    return '<div class="' + cls + ' is-placeholder" aria-hidden="true">' +
      '<img src="' + FOTO_SEMENTARA + '" alt="" width="168" height="240" loading="lazy" decoding="async">' +
      "</div>";
  }

  /* ---------- katalog ---------- */
  var state = { cat: "all", q: "", sort: "katalog" };
  var grid = $("[data-grid]");
  var emptyEl = $("[data-empty]");
  var statusEl = $("[data-status]");

  function kategoriNama(id) {
    var k = D.kategori.filter(function (x) { return x.id === id; })[0];
    return k ? k.nama : "";
  }

  function match(p) {
    if (state.cat !== "all" && p.kategori !== state.cat) return false;
    if (!state.q) return true;
    var hay = (p.nama + " " + p.spesifikasi + " " + kategoriNama(p.kategori) + " " + p.satuan).toLowerCase();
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
      '<span aria-live="polite">' + n + "</span>" +
      '<button type="button" data-inc="' + id + '" aria-label="Tambah jumlah"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>' +
      "</div>";
  }

  function cardHTML(p, eager) {
    var badges = "";
    if (p.dp) badges += '<span class="item__badge item__badge--dp">Perlu DP</span>';
    return '<article class="item' + (cart[p.id] ? " is-in" : "") + '" data-card="' + p.id + '">' +
      photoHTML(p, "item__photo", eager) +
      '<div class="item__body">' +
        '<p class="item__cat">' + esc(kategoriNama(p.kategori)) + "</p>" +
        '<h3 class="item__name">' + nm(p.nama) + "</h3>" +
        '<p class="item__spec">' + nm(p.spesifikasi) + "</p>" +
        (badges ? '<div class="item__badges">' + badges + "</div>" : "") +
        '<div class="item__foot">' +
          '<div class="item__price">Rp' + num(p.harga) +
            '<span class="item__unit">per ' + esc(p.satuan) + "</span></div>" +
          '<div data-ctl="' + p.id + '">' + ctlHTML(p.id) + "</div>" +
        "</div>" +
      "</div>" +
    "</article>";
  }

  function renderCatalog() {
    var list = sorted(D.produk.filter(match));
    grid.innerHTML = list.map(function (p, i) { return cardHTML(p, i < 8); }).join("");
    emptyEl.hidden = list.length > 0;
    statusEl.textContent = list.length + " barang ditampilkan" + (state.q ? ' untuk pencarian "' + state.q + '"' : "");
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
      b.innerHTML = '<span class="chip__long">' + esc(k.nama) + "</span>" +
        '<span class="chip__short">' + esc(k.singkat || k.nama) + "</span>" +
        ' <span class="chip__n">' + n + "</span>";
      box.appendChild(b);
    });
    var all = $('[data-cat="all"] .chip__n');
    if (all) all.textContent = D.produk.length;
  }

  /* ---------- paket ---------- */
  function renderBundles() {
    var box = $("[data-bundles]");
    box.innerHTML = D.bundling.map(function (b, bi) {

      var isi = b.isi.map(function (it) {
        var p = produkById[it.id];
        if (!p) return "";
        return "<li><span>" + esc(p.nama) + "</span><span>" + (it.qty > 1 ? "×" + it.qty : "") + "</span></li>";
      }).join("");
      var pct = Math.round((b._hemat / b._satuan) * 100);
      return '<article class="pack' + (b.unggulan ? " pack--top" : "") + (cart[b.id] ? " is-in" : "") + '" data-bundle="' + b.id + '">' +
        photoHTML(b, "pack__photo") +
        (b.unggulan ? '<span class="pack__flag">Paling lengkap</span>' : "") +
        '<div class="pack__body">' +
          '<p class="pack__for">' + esc(b.untuk) + "</p>" +
          "<h3>" + esc(b.nama) + "</h3>" +
          '<ul class="pack__isi">' + isi + "</ul>" +
          '<div class="pack__foot">' +
            '<div class="pack__prices">' +
              '<span class="pack__now"><small>Rp</small>' + num(b.harga) + "</span>" +
            "</div>" +
            '<p class="pack__satuan">Beli satuan ' + rp(b._satuan) + " · hemat " + rp(b._hemat) + " (" + pct + "%)</p>" +
            '<div data-ctl="' + b.id + '">' + ctlHTML(b.id) + "</div>" +
          "</div>" +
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
    syncFab();
  }

  function bump() {
    $$("[data-count]").forEach(function (el) {
      el.classList.add("is-hot");
      setTimeout(function () { el.classList.remove("is-hot"); }, 400);
    });
  }

  var toastTimer, toastAction = null;
  function toast(msg, action) {
    var t = $("[data-toast]");
    toastAction = action || null;
    t.innerHTML = esc(msg) + (action ? ' <button class="toast__btn" type="button" data-toast-action>Urungkan</button>' : "");
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("is-on");
      toastAction = null;
    }, action ? 7000 : 2400);
  }

  /* ---------- pesan WhatsApp ---------- */
  function waNumber() { return String(TOKO.wa || "").replace(/[^\d]/g, ""); }
  function waReady() {
    var n = waNumber();
    return n.indexOf("X") === -1 && /^62\d{8,14}$/.test(n);
  }

  function qtyText(it, n) {
    // satuan seperti "10 pcs" atau "40 pcs" adalah satu bungkus, bukan 1 buah
    return /^\d/.test(it.satuan) ? n + " × " + it.satuan : n + " " + it.satuan;
  }

  function message(opts) {
    var nama = (opts && opts.nama) || "(nama belum diisi)";
    var temu = (opts && opts.temu) || TOKO.titikTemu[0];
    var catatan = (opts && opts.catatan) || "";
    var jam = new Date().toLocaleString("id-ID", { day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" });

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

  /* ---------- formulir ---------- */
  var FORM_KEY = "telehub.form.v1";
  function simpanForm() {
    try {
      localStorage.setItem(FORM_KEY, JSON.stringify({ nama: $("#nama").value, temu: $("#temu").value }));
    } catch (e) {}
  }

  function initForm() {
    var sel = $("#temu");
    TOKO.titikTemu.forEach(function (t) {
      var o = document.createElement("option");
      o.value = t; o.textContent = t;
      sel.appendChild(o);
    });

    var nama = $("#nama");

    // isi lagi nama & titik temu dari pesanan sebelumnya
    try {
      var f = JSON.parse(localStorage.getItem(FORM_KEY) || "{}");
      if (f.nama) nama.value = f.nama;
      if (f.temu) sel.value = f.temu;
    } catch (e) {}

    nama.addEventListener("change", simpanForm);
    sel.addEventListener("change", simpanForm);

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
      simpanForm();
      openWa(message(f));

      // kosongkan keranjang, tapi simpan salinannya untuk "Urungkan"
      var salinan = JSON.parse(JSON.stringify(cart));
      cart = {};
      save();
      paint();
      toast("Pesan terisi di WhatsApp. Keranjang dikosongkan.", function () {
        cart = salinan;
        save();
        paint();
        toast("Pesanan dikembalikan ke keranjang.");
      });
    });

    // Enter di nama / titik temu = kirim; Enter di catatan tetap baris baru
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
    syncFab();
  }
  function closeTray() {
    if (!isOpen) return;
    isOpen = false;
    tray.classList.remove("is-open");
    tray.setAttribute("aria-hidden", "true");
    scrim.classList.remove("is-on");
    setTimeout(function () { scrim.hidden = true; }, 240);
    document.documentElement.style.overflow = "";
    $$("[data-tray-toggle]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    syncFab();
  }

  document.addEventListener("keydown", function (e) {
    if (!isOpen) return;
    if (e.key === "Escape") { closeTray(); return; }
    if (e.key !== "Tab") return;
    var f = $$("button, a[href], input, select, textarea", tray).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- teks dari data ---------- */
  function fill() {
    $$("[data-jam]").forEach(function (el) { el.textContent = TOKO.jam; });
    $$("[data-lokasi]").forEach(function (el) { el.textContent = TOKO.lokasi; });
    $$("[data-update]").forEach(function (el) { el.textContent = TOKO.diperbarui; });

    if (!waReady()) {
      console.warn("TeleHub: toko.wa belum diisi di assets/js/data.js — tombol WhatsApp belum aktif.");
      $$("[data-wa]").forEach(function (a) { a.setAttribute("href", "#kontak"); });
      return;
    }
    var href = "https://wa.me/" + waNumber() + "?text=" + encodeURIComponent("Halo TeleHub, saya mau tanya komponen.");
    $$("[data-wa]").forEach(function (a) { a.href = href; a.target = "_blank"; });
  }

  /* ---------- klik ---------- */
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-toast-action]")) {
      if (toastAction) { var fn = toastAction; toastAction = null; fn(); }
      return;
    }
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

  /* ---------- penanda bagian aktif ---------- */
  function initSpy() {
    var links = $$(".top__nav a");
    if (!("IntersectionObserver" in window) || !links.length) return;
    var map = {}, secs = [];
    links.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute("href"));
      if (sec) { map[sec.id] = a; secs.push(sec); }
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove("is-active"); });
        var a = map[en.target.id];
        if (a) a.classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    secs.forEach(function (s) { io.observe(s); });
  }

  /* ---------- tombol keranjang melayang ---------- */
  function syncFab() {
    var n = count();
    fab.classList.toggle("is-hidden", n === 0 || isOpen);
    document.body.classList.toggle("has-cart", n > 0);
  }

  /* ---------- mulai ---------- */
  renderChips();
  fill();
  initForm();
  initSpy();
  paint();
})();

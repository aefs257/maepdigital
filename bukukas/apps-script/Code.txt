/**
 * BUKU KAS — Apps Script
 * Jembatan antara web Buku Kas (GitHub Pages / domain sendiri), Google Sheet, dan bot Telegram.
 *
 * Cara pasang singkat (lihat panduan lengkap di halaman /bukukas/panduan.html):
 *  1. Buka Google Sheet "Buku Kas" → Ekstensi → Apps Script. Hapus isi Code.gs, tempel seluruh file ini, Simpan.
 *  2. Pilih fungsi  setup  di atas, tekan Jalankan, izinkan akses. Kunci web muncul di Log eksekusi.
 *  3. Terapkan → Deployment baru → Jenis: Aplikasi web → Jalankan sebagai: Saya → Akses: Siapa saja → Terapkan.
 *     Salin URL aplikasi web (berakhiran /exec).
 *  4. Buka web Buku Kas, tempel URL dan kunci di layar Sambungkan.
 *  5. (Opsional) Bot Telegram: isi BOT_TOKEN dan WEB_APP_URL di Setelan project → Properti skrip,
 *     lalu jalankan fungsi  setupTelegram .
 */

const TAB_TX = 'Transaksi', TAB_REK = 'Rekening';
const LISTS = {
  aset:       { tab: 'Aset',       cols: ['id', 'nama', 'jenis', 'nilai', 'catatan', 'diperbarui'] },
  piutang:    { tab: 'Piutang',    cols: ['id', 'nama', 'jumlah', 'dibayar', 'tglPinjam', 'tglBayar', 'catatan', 'lunas'] },
  tanggungan: { tab: 'Tanggungan', cols: ['id', 'nama', 'jumlah', 'tgl', 'catatan', 'dibayar'] }
};
const NUM_COLS = ['nilai', 'jumlah', 'dibayar'];
const BOOL_COLS = ['lunas'];

/* ---------------- setelan ---------------- */
function props_() { return PropertiesService.getScriptProperties(); }
function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function tz_() { return ss_().getSpreadsheetTimeZone() || 'Asia/Jakarta'; }

/** Jalankan sekali. Membuat kunci web dan tab yang dibutuhkan. */
function setup() {
  const p = props_();
  if (!p.getProperty('API_KEY')) p.setProperty('API_KEY', Utilities.getUuid().replace(/-/g, '').slice(0, 24));
  ensureTabs_();
  Logger.log('KUNCI WEB (salin ke web Buku Kas): ' + p.getProperty('API_KEY'));
  Logger.log('Kalau ingin kunci baru, hapus properti API_KEY di Setelan project lalu jalankan setup lagi.');
}

function ensureTabs_() {
  const s = ss_();
  if (!s.getSheetByName(TAB_TX)) {
    const t = s.insertSheet(TAB_TX);
    t.getRange(1, 1, 1, 8).setValues([['Tanggal', 'Keterangan', 'Kategori', 'Jenis', 'Jumlah (Rp)', 'Metode/Akun', 'Catatan', 'ID']]).setFontWeight('bold');
    t.setFrozenRows(1);
  }
  if (!s.getSheetByName(TAB_REK)) {
    const r = s.insertSheet(TAB_REK);
    r.getRange(1, 1, 1, 5).setValues([['Rekening', 'Saldo awal', 'Per tanggal', 'Saldo sekarang', 'Catatan']]).setFontWeight('bold');
    r.setFrozenRows(1);
  }
  Object.keys(LISTS).forEach(k => {
    const L = LISTS[k];
    if (!s.getSheetByName(L.tab)) {
      const sh = s.insertSheet(L.tab);
      sh.getRange(1, 1, 1, L.cols.length).setValues([L.cols]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
  });
}

/* ---------------- bantuan ---------------- */
const pad_ = n => String(n).padStart(2, '0');
function d2s_(v) {
  if (v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, tz_(), 'yyyy-MM-dd');
  v = String(v == null ? '' : v).trim();
  let m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return m[3] + '-' + pad_(m[2]) + '-' + pad_(m[1]);
  m = v.match(/^(\d{4})-(\d\d)-(\d\d)/);
  return m ? m[1] + '-' + m[2] + '-' + m[3] : '';
}
function s2d_(s) { const m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)$/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : ''; }
function num_(v) {
  if (typeof v === 'number') return Math.round(v);
  v = String(v == null ? '' : v);
  const n = parseInt(v.replace(/\D/g, ''), 10) || 0;
  return /^\s*(-|\()/.test(v) ? -n : n;
}
const aman_ = v => { v = String(v == null ? '' : v); return /^[=+\-@]/.test(v) ? "'" + v : v; };
const newId_ = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const rp_ = n => (n < 0 ? '-' : '') + 'Rp ' + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/* ---------------- baca semua data ---------------- */
function readAll_() {
  ensureTabs_();
  const s = ss_();
  const t = s.getSheetByName(TAB_TX), n = t.getLastRow();
  let tx = [];
  if (n >= 2) {
    const vals = t.getRange(2, 1, n - 1, 8).getValues();
    const isiId = [];
    vals.forEach((v, i) => {
      if (!String(v[7] || '').trim() && (v[0] || v[1] || v[4])) { v[7] = newId_() + i; isiId.push(i); }
    });
    if (isiId.length) t.getRange(2, 8, vals.length, 1).setValues(vals.map(v => [v[7]]));
    tx = vals.map(v => ({
      id: String(v[7] || ''), tgl: d2s_(v[0]), ket: String(v[1]), kat: String(v[2]),
      jenis: String(v[3]) === 'Masuk' ? 'Masuk' : 'Keluar', jml: Math.abs(num_(v[4])), metode: String(v[5]).trim(), catatan: String(v[6])
    })).filter(x => x.id && x.tgl);
  }
  const r = s.getSheetByName(TAB_REK), nr = r.getLastRow();
  const rek = nr < 2 ? [] : r.getRange(2, 1, nr - 1, 5).getValues()
    .map(v => ({ nama: String(v[0]).trim(), saldo: num_(v[1]), per: d2s_(v[2]), catatan: String(v[4] || '') }))
    .filter(x => x.nama);
  const out = { tx, rek };
  Object.keys(LISTS).forEach(k => {
    const L = LISTS[k], sh = s.getSheetByName(L.tab), m = sh.getLastRow();
    out[k] = m < 2 ? [] : sh.getRange(2, 1, m - 1, L.cols.length).getValues().filter(v => String(v[0]).trim()).map(v => {
      const o = {};
      L.cols.forEach((c, i) => {
        let x = v[i];
        if (x instanceof Date) x = d2s_(x);
        if (BOOL_COLS.indexOf(c) >= 0 || (k === 'tanggungan' && c === 'dibayar')) x = x === true || String(x).toUpperCase() === 'TRUE';
        else if (NUM_COLS.indexOf(c) >= 0) x = num_(x);
        else x = String(x == null ? '' : x);
        o[c] = x;
      });
      return o;
    });
  });
  return out;
}

/* ---------------- tulis ---------------- */
function txRow_(r) { return [s2d_(r.tgl) || new Date(), aman_(r.ket), r.kat || '', r.jenis === 'Masuk' ? 'Masuk' : 'Keluar', Math.abs(Number(r.jml)) || 0, r.metode || '', aman_(r.catatan || 'via web'), r.id || newId_()]; }
function findRowById_(sh, col, id) {
  const n = sh.getLastRow(); if (n < 2 || !id) return 0;
  const ids = sh.getRange(2, col, n - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}
function addTx_(items) {
  const t = ss_().getSheetByName(TAB_TX);
  const rows = items.map(txRow_);
  if (rows.length) t.getRange(t.getLastRow() + 1, 1, rows.length, 8).setValues(rows);
}

function handle_(a, b) {
  const s = ss_();
  if (a === 'all') return readAll_();
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (a === 'addTx') addTx_(b.items || []);
    else if (a === 'updTx') {
      const t = s.getSheetByName(TAB_TX), row = findRowById_(t, 8, b.item && b.item.id);
      if (!row) throw new Error('Transaksi tidak ditemukan. Muat ulang data.');
      t.getRange(row, 1, 1, 8).setValues([txRow_(b.item)]);
    } else if (a === 'delTx') {
      const t = s.getSheetByName(TAB_TX), row = findRowById_(t, 8, b.id);
      if (row) t.deleteRow(row);
    } else if (a === 'putRek') {
      const r = s.getSheetByName(TAB_REK), it = b.item || {};
      const n = r.getLastRow(), names = n < 2 ? [] : r.getRange(2, 1, n - 1, 1).getValues().map(v => String(v[0]).trim());
      let row = 0;
      if (b.lama) { const i = names.indexOf(b.lama); if (i < 0) throw new Error('Rekening tidak ditemukan. Muat ulang data.'); row = i + 2; }
      else { const i = names.indexOf(''); row = i >= 0 ? i + 2 : n + 1; }
      r.getRange(row, 1, 1, 3).setValues([[aman_(it.nama), Number(it.saldo) || 0, s2d_(it.per)]]);
      r.getRange(row, 5).setValue(aman_(it.catatan || ''));
    } else if (a === 'delRek') {
      const r = s.getSheetByName(TAB_REK), n = r.getLastRow();
      const names = n < 2 ? [] : r.getRange(2, 1, n - 1, 1).getValues().map(v => String(v[0]).trim());
      const i = names.indexOf(b.nama);
      if (i >= 0) { r.getRange(i + 2, 1, 1, 3).clearContent(); r.getRange(i + 2, 5).clearContent(); }
    } else if (a === 'putList' || a === 'delList') {
      const L = LISTS[b.col]; if (!L) throw new Error('Daftar tidak dikenal');
      const sh = s.getSheetByName(L.tab), id = a === 'putList' ? b.item && b.item.id : b.id;
      const row = findRowById_(sh, 1, id);
      if (a === 'delList') { if (row) sh.deleteRow(row); }
      else {
        const vals = L.cols.map(c => { const x = b.item[c]; return typeof x === 'string' ? aman_(x) : (x == null ? '' : x); });
        sh.getRange(row || sh.getLastRow() + 1, 1, 1, vals.length).setValues([vals]);
      }
    } else throw new Error('Perintah tidak dikenal: ' + a);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return readAll_();
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function keyOk_(k) { const key = props_().getProperty('API_KEY'); return key && k === key; }

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!p.key) return HtmlService.createHtmlOutput('<p style="font-family:sans-serif">Apps Script Buku Kas aktif. Salin URL ini ke web Buku Kas.</p>');
  if (!keyOk_(p.key)) return json_({ ok: false, error: 'Kunci salah' });
  let b = {};
  try { b = JSON.parse(p.p || '{}'); } catch (x) {}
  try { return json_({ ok: true, data: handle_(p.action || 'all', b) }); }
  catch (err) { return json_({ ok: false, error: String(err.message || err) }); }
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  let b = {};
  try { b = JSON.parse((e.postData && e.postData.contents) || '{}'); } catch (x) {}
  if (b.update_id !== undefined) {               // pesan dari Telegram
    if (p.tg && p.tg === props_().getProperty('TG_SECRET')) { try { telegram_(b); } catch (x) { console.error(x); } }
    return ContentService.createTextOutput('ok');
  }
  if (!keyOk_(b.key)) return json_({ ok: false, error: 'Kunci salah' });
  try { return json_({ ok: true, data: handle_(b.action, b) }); }
  catch (err) { return json_({ ok: false, error: String(err.message || err) }); }
}

/* ================= BOT TELEGRAM ================= */
/** Jalankan setelah BOT_TOKEN dan WEB_APP_URL diisi di Properti skrip. */
function setupTelegram() {
  const p = props_(), token = p.getProperty('BOT_TOKEN'), url = p.getProperty('WEB_APP_URL');
  if (!token || !url) throw new Error('Isi dulu properti BOT_TOKEN dan WEB_APP_URL di Setelan project → Properti skrip.');
  if (!p.getProperty('TG_SECRET')) p.setProperty('TG_SECRET', Utilities.getUuid().replace(/-/g, ''));
  const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/setWebhook', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ url: url + '?tg=' + p.getProperty('TG_SECRET'), drop_pending_updates: true, allowed_updates: ['message'] })
  });
  Logger.log(res.getContentText());
  Logger.log('Sekarang kirim /start ke bot Anda di Telegram.');
}

function tgSend_(chat, text) {
  UrlFetchApp.fetch('https://api.telegram.org/bot' + props_().getProperty('BOT_TOKEN') + '/sendMessage', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: chat, text: text, parse_mode: 'HTML' })
  });
}

function telegram_(u) {
  const m = u.message; if (!m || !m.text) return;
  const chat = String(m.chat.id), text = m.text.trim(), p = props_();
  const izin = String(p.getProperty('ALLOWED_CHAT_ID') || '').split(',').map(x => x.trim()).filter(Boolean);
  if (!izin.length) {
    tgSend_(chat, 'Bot Buku Kas belum dikunci.\nChat ID Anda: <code>' + chat + '</code>\n\nIsi angka ini di Properti skrip dengan nama <b>ALLOWED_CHAT_ID</b>, lalu kirim pesan lagi.');
    return;
  }
  if (izin.indexOf(chat) < 0) return;
  const low = text.toLowerCase();
  if (low === '/start' || low === '/bantuan' || low === '/help') {
    tgSend_(chat, '👋 <b>Buku Kas</b> siap.\nKetik transaksi seperti biasa:\n• beli bensin 50rb dari BCA\n• masuk jual produk 250rb ke BCA\n• transfer 100rb dari BCA ke Tunai\n\nPerintah: /saldo · /hariini · /batal (hapus catatan terakhir)');
    return;
  }
  const data = readAll_();
  if (low === '/saldo') { tgSend_(chat, saldoTeks_(data)); return; }
  if (low === '/hariini') {
    const hari = Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd');
    const l = data.tx.filter(t => t.tgl === hari);
    tgSend_(chat, l.length ? '<b>Hari ini</b>\n' + l.map(t => (t.jenis === 'Masuk' ? '🟢 +' : '🔴 -') + rp_(t.jml) + ' ' + esc_(t.ket) + (t.metode ? ' · ' + esc_(t.metode) : '')).join('\n') : 'Belum ada transaksi hari ini.');
    return;
  }
  if (low === '/batal') {
    const t = ss_().getSheetByName(TAB_TX), n = t.getLastRow();
    if (n < 2) { tgSend_(chat, 'Tidak ada yang bisa dihapus.'); return; }
    const v = t.getRange(n, 1, 1, 8).getValues()[0];
    if (String(v[6]).indexOf('via Telegram') < 0) { tgSend_(chat, 'Catatan terakhir bukan dari Telegram, jadi tidak saya hapus. Hapus lewat web.'); return; }
    t.deleteRow(n);
    if (String(v[7]).slice(-2) === '-m' && n - 1 >= 2) { const v2 = t.getRange(n - 1, 8).getValue(); if (String(v2).slice(-2) === '-k') t.deleteRow(n - 1); }
    tgSend_(chat, '↩️ Dihapus: ' + esc_(v[1]) + ' ' + rp_(num_(v[4])));
    return;
  }
  const o = baca_(text, data.rek.map(r => r.nama));
  if (!o.jml) { tgSend_(chat, 'Jumlahnya belum terbaca. Contoh: <i>beli makan 30rb dari BCA</i>'); return; }
  const id = newId_(), tgl = o.tgl;
  if (o.ke) {
    addTx_([{ id: id + '-k', tgl, ket: text, kat: 'Transfer Keluar', jenis: 'Keluar', jml: o.jml, metode: o.metode, catatan: 'via Telegram' },
            { id: id + '-m', tgl, ket: text, kat: 'Transfer Masuk', jenis: 'Masuk', jml: o.jml, metode: o.ke, catatan: 'via Telegram' }]);
    tgSend_(chat, '✅ Pindah <b>' + rp_(o.jml) + '</b> dari ' + esc_(o.metode) + ' ke ' + esc_(o.ke));
  } else {
    addTx_([{ id, tgl, ket: text, kat: o.kat, jenis: o.jenis, jml: o.jml, metode: o.metode, catatan: 'via Telegram' }]);
    tgSend_(chat, (o.jenis === 'Masuk' ? '🟢' : '🔴') + ' Tercatat: <b>' + o.jenis + ' ' + rp_(o.jml) + '</b>\n' + esc_(o.kat) + (o.metode ? ' · ' + esc_(o.metode) : ' · <i>tanpa rekening</i>') + (tgl !== Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd') ? ' · ' + tgl : '') + '\nSalah? kirim /batal');
  }
}
const esc_ = s => String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function saldoTeks_(d) {
  const m = {}; d.rek.forEach(r => m[r.nama] = { s: r.saldo, per: r.per });
  let lain = 0;
  d.tx.forEach(t => { const s = t.jenis === 'Masuk' ? 1 : -1, a = m[t.metode]; if (a) { if (!a.per || t.tgl >= a.per) a.s += s * t.jml; } else lain += s * t.jml; });
  let tot = lain;
  const baris = d.rek.map(r => { tot += m[r.nama].s; return '• ' + esc_(r.nama) + ': ' + rp_(m[r.nama].s); });
  if (lain) baris.push('• Tanpa rekening: ' + rp_(lain));
  return '<b>Saldo</b>\n' + baris.join('\n') + '\n\n<b>Total: ' + rp_(tot) + '</b>';
}

/* ---------- pembaca kalimat (sama dengan di web) ---------- */
const KM = [['Gaji', ['gaji', 'gajian', 'upah', 'honor']], ['Bonus / Komisi', ['bonus', 'komisi', 'fee', 'thr', 'cashback']], ['Transfer Masuk', ['transfer masuk', 'tf masuk', 'transfer', 'tf', 'dikirim', 'kiriman']], ['Penjualan / Usaha', ['jual', 'jualan', 'penjualan', 'omzet', 'omset', 'order', 'pesanan', 'closing', 'laku']]];
const KK = [['Cicilan', ['cicilan', 'angsuran', 'kredit', 'kpr', 'leasing', 'paylater', 'pinjol']], ['Biaya Kuliah', ['kuliah', 'ukt', 'spp', 'semester', 'kampus', 'skripsi', 'wisuda']], ['Transfer Keluar', ['transfer ke', 'tf ke', 'kirim uang']], ['Modal Usaha', ['modal', 'stok', 'restock', 'kulakan', 'bahan baku', 'iklan', 'ads', 'packing', 'kemasan', 'ongkir', 'reseller']], ['Listrik, Air & Internet', ['listrik', 'pln', 'token', 'pdam', 'air', 'internet', 'wifi', 'indihome']], ['Pulsa & Paket Data', ['pulsa', 'paket data', 'kuota']], ['Transportasi & Bensin', ['bensin', 'pertalite', 'pertamax', 'bbm', 'parkir', 'tol', 'ojek', 'ojol', 'gojek', 'grab', 'ongkos', 'servis', 'service', 'angkot', 'krl', 'busway']], ['Makan & Minum', ['makan', 'minum', 'kopi', 'sarapan', 'nasi', 'bakso', 'mie', 'jajan', 'snack', 'gofood', 'grabfood', 'shopeefood', 'resto', 'warung', 'eskrim', 'es krim']], ['Kesehatan', ['obat', 'dokter', 'apotek', 'klinik', 'rumah sakit', 'bpjs', 'vitamin']], ['Sedekah & Donasi', ['sedekah', 'infak', 'infaq', 'zakat', 'donasi', 'amal', 'kondangan']], ['Hiburan', ['nonton', 'bioskop', 'film', 'netflix', 'spotify', 'youtube premium', 'game', 'liburan', 'jalan-jalan']], ['Rumah Tangga', ['sabun', 'deterjen', 'perabot', 'kontrakan', 'kos', 'kost', 'sewa rumah', 'laundry', 'gas', 'galon']], ['Belanja Harian', ['belanja', 'sayur', 'beras', 'minyak', 'telur', 'indomaret', 'alfamart', 'pasar', 'gula']], ['Keluarga', ['anak', 'istri', 'suami', 'ortu', 'orang tua', 'ibu', 'bapak', 'uang saku', 'adik', 'kakak']]];
const KATA_MASUK = ['masuk', 'terima', 'diterima', 'dapat', 'dapet', 'pemasukan', 'gaji', 'gajian', 'jual', 'jualan', 'penjualan', 'omzet', 'omset', 'bonus', 'komisi', 'thr', 'cashback', 'laku', 'dibayar', 'pelunasan dari'];
const re_ = k => new RegExp('(^|[^a-z0-9])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)');
const ada_ = (t, ks) => ks.some(k => re_(k).test(t));
const cari_ = (t, l) => { for (const [n, ks] of l) if (ada_(t, ks)) return n; return null; };
function jumlah_(t) {
  const p = /(?<![a-z0-9.,])(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta)?(?![a-z0-9])/g; let u = null, b = 0, m;
  while ((m = p.exec(t))) {
    let a = m[1], s = m[2], v;
    if (s) { if ((a.match(/[.,]/g) || []).length > 1) a = a.replace(/[.,]/g, ''); else a = a.replace(',', '.'); v = Math.round(parseFloat(a) * (s === 'jt' || s === 'juta' ? 1e6 : 1e3)); if (u === null && v > 0) u = v; }
    else { v = parseInt(a.replace(/[.,]/g, ''), 10); if (v >= 100 && v > b) b = v; }
  }
  return u || (b || null);
}
function baca_(teks, namaRek) {
  const t = ' ' + teks.toLowerCase() + ' ';
  const sebut = n => { n = n.toLowerCase(); return n === 'tunai' ? [n, 'tunai', 'cash', 'kes', 'dompet'] : [n]; };
  const setelah = w => { for (const r of namaRek) for (const n of sebut(r)) if (re_(w + ' ' + n).test(t) || re_(w + ' rekening ' + n).test(t)) return r; return ''; };
  const disebut = () => { for (const r of namaRek) if (ada_(t, sebut(r))) return r; return ''; };
  const j = jumlah_(t);
  const kt = /\b(keluar|bayar|beli|pengeluaran)\b/.test(t), mt = /^\s*(\+|masuk\b|pemasukan\b)/.test(t);
  const jenis = (mt || (!kt && ada_(t, KATA_MASUK))) ? 'Masuk' : 'Keluar';
  const d = new Date(); if (/\bkemarin\b/.test(t)) d.setDate(d.getDate() - 1);
  const tgl = Utilities.formatDate(d, tz_(), 'yyyy-MM-dd');
  const dari = setelah('dari'), ke = setelah('ke');
  if (dari && ke && dari !== ke && /\b(transfer|tf|pindah|pindahkan|mutasi|tarik|setor|topup|top up|isi)\b/.test(t)) return { jml: j, jenis: 'Keluar', kat: 'Transfer Keluar', metode: dari, ke, tgl };
  const kat = cari_(t, jenis === 'Masuk' ? KM : KK) || 'Lain-lain (' + jenis + ')';
  return { jml: j, jenis, kat, metode: (jenis === 'Masuk' ? (ke || dari) : (dari || ke)) || disebut(), tgl };
}

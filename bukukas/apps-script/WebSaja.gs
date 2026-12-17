/**
 * BUKU KAS — bagian WEB saja (untuk project Apps Script yang sudah punya bot Telegram sendiri).
 * Tambahkan sebagai file baru (mis. WebBukuKas.gs) di project yang sama. Tidak memakai doPost,
 * jadi bot yang sudah ada tetap berjalan. Jalankan  setup  sekali, lalu buat Deployment baru (Aplikasi web).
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

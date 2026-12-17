# Maep Digital

Situs jualan **Dashboard Jualan**: https://maepdigital.my.id/

| Alamat | Isi |
|---|---|
| `/` | Halaman promosi, fitur, harga, FAQ |
| `/demo/` | Demo dashboard. Data contoh di-reset setiap halaman dibuka |
| `/bukukas/` | Buku Kas: catat keuangan, tersambung ke Google Sheet lewat Apps Script + bot Telegram |
| `/bukukas/panduan.html` | Panduan pasang Buku Kas (Apps Script, web, bot Telegram) |

Tombol pesan: isi nomor WhatsApp di konstanta `WA` (dan opsional `TOKO_URL`) di bagian bawah `index.html`.

DNS (Domain Murah): 4 record `A` untuk `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153;
`CNAME www` → `aefs257.github.io`. GitHub Pages: Settings → Pages → branch `main`, folder `/ (root)`.

Buku Kas: kode Apps Script ada di `bukukas/apps-script/Code.gs` (salinan `Code.txt` untuk dibaca di browser; samakan keduanya bila diubah). Tidak ada data pribadi di repo — URL dan kunci disimpan di browser pengguna.

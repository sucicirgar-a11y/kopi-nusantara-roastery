# Kopi Nusantara Roastery

Aplikasi web katalog biji kopi Nusantara dan pemesanan langsung via WhatsApp dengan konfigurasi keamanan HTTP/CSP.

## Struktur Berkas
- `index.html`: Struktur halaman, meta CSP cadangan, dan komponen antarmuka.
- `style.css`: Gaya kustom dan variabel warna (`#F6F1E9`, `#5C6B4B`, `#D87355`).
- `app.js`: Logika katalog, pencarian, filter, keranjang `LocalStorage`, dan checkout WhatsApp aman (`textContent` & sanitasi input).
- `vercel.json`: Konfigurasi header keamanan HTTP untuk deployment di Vercel.

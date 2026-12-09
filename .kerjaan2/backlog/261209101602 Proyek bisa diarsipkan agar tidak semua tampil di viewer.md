---
type: feature
priority: medium
lane: standard
blocked_by: []
related: []
touches: []
created: 2026-12-09 10:16
---

## Background

Pemilik (9 Desember 2026), dengan tangkapan layar `/Users/mirza/Desktop/Screenshot 2026-12-09 at 10.14.05.png`:
"Saya ingin ada fitur \"archive\" sehingga tidak semua project dimunculkan.
Cara kerja ini sebenarnya sudah pernah diimplementasi di project `kerjaan`
(project sebelum `kerjaan2`). Coba aja kamu cek".

Di tangkapan layar, pemilih proyek di kepala halaman memuat 12 proyek,
termasuk yang sudah tidak dipakai (nukitu-old3, nukitu-old4,
scenario-explorer-old, nukitu-2612031930), sehingga daftarnya harus digulir.

Cara kerja di `kerjaan` (dibaca mandor dari kodenya,
/Users/mirza/Workspace/kerjaan/viewer/web/archive.js, home.js, switcher.js,
dan README): halaman depan punya dua tab, Active dan Archived; tiap proyek
punya tombol Archive / Unarchive; pilihan diingat per browser
(localStorage), tab tersimpan di alamat (`#archived`), tab lain di browser
yang sama ikut berubah; pindah proyek dari kepala halaman hanya menampilkan
proyek aktif. Ini cocok dengan aturan viewer kerjaan2 bahwa server hanya
membaca dan tidak pernah menulis.

## Request

## Done when

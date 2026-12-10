---
type: feature
priority: medium
lane: standard
blocked_by: []
related: []
touches: []
created: 2026-12-10 10:13
---

## Background

Asal: pesan dari sesi Nukitu (nukitu-5f) kepada mandor, 10 Desember 2026,
dengan usulan lengkap dan buktinya di `/Users/mirza/Workspace/nukitu-lab/_lab/usulan-kerjaan2.md` (bahan lab di folder yang
sama). Pesan itu menyebut usulan ini sudah disetujui pemilik; mandor belum
mendengarnya langsung dari pemilik.

Masalah (dari usulan, bagian 1): di Nukitu satu planner membuat 31 tiket
pemindahan ke database dalam 4 detik. Tiket uang (054904) dijadwalkan
sebelum tiket Kontrak, padahal angka "uang ditahan" di Saldo dihitung dari
Kontrak, sehingga Done when tiket uang bertentangan dengan Out of scope-nya.
Worker melihatnya tetapi tetap membangun, karena aturannya "jangan berhenti
menunggu pemilik; bangun pilihan yang kamu rekomendasikan". Di lab, dua
lari ulang membangun sekitar 1.900 baris mekanisme cacat; dengan aturan
"survei dulu" worker menemukan urutan yang salah dalam 2 menit tanpa menulis
kode.

Usulan: langkah pertama worker adalah survei (tiket, Done when, Decisions,
kode yang akan disentuh, tiket lain lewat `k2 show`/`k2 ls`), dengan hasil
LANJUT, URUTAN (ada yang harus lebih dulu, bukti berkas:baris), BERTENTANGAN
(butir yang tak mungkin terpenuhi bersamaan) atau PERTANYAAN (uang pengguna,
menghapus data, mengubah yang dilihat pengguna, memilih antara dua perilaku
yang sama-sama lulus tes). Untuk URUTAN dan BERTENTANGAN worker berhenti
tanpa kode, tiket kembali ke antrean menunggu planner, lewat perintah baru
seperti `k2 flag <id> --order|--conflict "<alasan + bukti>"`. Aturan "bangun
pilihan yang kamu rekomendasikan" dibatasi pada yang murah dibatalkan.

Catatan mandor: usulan ini mengubah keputusan blueprint bahwa worker tidak
pernah berhenti menunggu pemilik; perubahan itu milik pemilik. Brief worker
terbesar sekarang 1.431 dari 1.500 kata, jadi aturan baru butuh ruang.

## Request

## Done when

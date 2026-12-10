---
type: feature
priority: medium
lane: standard
blocked_by: []
related: [261210101301]
touches: []
created: 2026-12-10 10:13
---

## Background

Asal: pesan dari sesi Nukitu (nukitu-5f) kepada mandor, 10 Desember 2026,
dengan usulan lengkap dan buktinya di `/Users/mirza/Workspace/nukitu-lab/_lab/usulan-kerjaan2.md` (bahan lab di folder yang
sama). Pesan itu menyebut usulan ini sudah disetujui pemilik; mandor belum
mendengarnya langsung dari pemilik.

Masalah (dari usulan, bagian 2): di lab dua reviewer menilai mekanisme yang
sama; yang pertama meluluskan dan mencatat risiko dua backend sebagai
"kualitas", yang kedua menyalakan dua backend di satu database, menemukan
Saldo Customer −1.460.000 (uang terpakai dua kali), dan menolak. Satu
reviewer bekerja seperti undian.

Usulan: untuk lane strict, dan tiket yang memperkenalkan mekanisme baru
(startup, pemulihan, serempak, restart, pembersihan data) atau menyentuh
banyak area, dua reviewer berjalan paralel: pemeriksa kontrak (setiap Done
when, Decisions, aturan proyek) dan pematah (hanya mencoba merusak mekanisme
baru). Satu menolak berarti ditolak; putusan berbeda dicatat sebagai sinyal.
Aturan putusan untuk semua reviewer: pelanggaran Done when atau aturan
proyek berarti tolak, bukan catatan kualitas; keputusan bisnis yang diambil
worker tanpa Decisions atau jawaban pemilik berarti tolak; risiko yang
diduga wajib diuji sebelum memutuskan.

## Request

## Done when

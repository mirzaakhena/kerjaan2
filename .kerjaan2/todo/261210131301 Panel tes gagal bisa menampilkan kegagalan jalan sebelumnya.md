---
type: bug
priority: medium
lane: standard
blocked_by: []
related: [261209120401]
touches: [viewer/testruns.mjs, tests/viewer.test.mjs]
created: 2026-12-10 13:13
---

## Background

Cache keluaran yang sudah diurai per berkas di viewer/testruns.mjs (readOutput) tidak dibersihkan bila jalan tes sejenis berakhir sebelum viewer pernah melihatnya berjalan, sehingga output.groups dan panel tes gagal masih menunjukkan kegagalan jalan lama walau ekor keluarannya sudah benar. Terjadi bila tab Tests tidak dibuka selama jalan, atau jalan lebih singkat dari satu kali tengok. Langkah (ditemukan worker 261209120401 di papan coba): 1. Di papan dengan satu tiket, jalankan k2 test <id> dengan satu tes gagal bernama gagal-1, buka tab Tests tiket itu sampai gagal-1 tampil, lalu tutup laci. 2. Ubah tes agar yang gagal gagal-2, jalankan k2 test <id> lagi sampai selesai tanpa membuka tab Tests. 3. Buka tab Tests: panel tes gagal (dan /api/p/<papan>/tests/<id> output.groups) masih menunjukkan gagal-1, padahal ekor keluaran menyebut gagal-2.

Lahir dari tindak lanjut F1 tiket 261209120401.

## How to reproduce

1. Di papan dengan satu tiket, jalankan `k2 test <id>` dengan satu tes gagal bernama gagal-1, buka tab Tests tiket itu di viewer sampai gagal-1 tampil, lalu tutup laci.
2. Ubah tes agar yang gagal gagal-2, jalankan `k2 test <id>` lagi sampai selesai tanpa membuka tab Tests.
3. Buka tab Tests: panel tes gagal (dan `output.groups` di `/api/p/<papan>/tests/<id>`) masih menunjukkan gagal-1, padahal ekor keluarannya menyebut gagal-2.

## Request

Tab Tests selalu menunjukkan kegagalan dari jalan tes yang terakhir selesai,
walau viewer tidak pernah melihat jalan itu berlangsung.

## Done when

- [ ] Mengikuti langkah reproduksi, panel tes gagal dan `output.groups` di API tes tiket itu menunjukkan gagal-2, bukan gagal-1.
- [ ] Hal yang sama berlaku untuk jalan perintah sendiri (`k2 test <id> -- <perintah>`): dua jalan berturut-turut yang selesai tanpa dilihat, panelnya menunjukkan kegagalan jalan kedua.
- [ ] Jalan yang ditonton selagi berlangsung tetap menampilkan kegagalannya seperti sekarang, saat berjalan dan setelah selesai.
- [ ] Seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane standard: perbaikan kode viewer yang hanya membaca, murah dibatalkan; light butuh izin pemilik untuk menurunkan lane
- Jalan bersama 261210153701 dan 261210125601: berkasnya terpisah (viewer saja), tidak ada data atau berkas bernomor bersama
- Akar masalah ada di cache keluaran yang diurai per berkas: jalan yang sudah selesai selalu memakai kunci yang sama, jadi jalan kedua yang tak pernah dilihat ditumpuk di atas pengurai jalan pertama. Kunci cache harus membedakan jalan (misalnya waktu hasil yang dicatat k2 atau waktu ubah berkas), untuk jalan test_command dan jalan perintah sendiri
- Diralat: jalan bersama 261210153701 saja; 261210125601 menunggu keduanya

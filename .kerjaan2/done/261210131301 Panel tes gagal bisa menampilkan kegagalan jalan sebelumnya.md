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

- [x] Mengikuti langkah reproduksi, panel tes gagal dan `output.groups` di API tes tiket itu menunjukkan gagal-2, bukan gagal-1.
- [x] Hal yang sama berlaku untuk jalan perintah sendiri (`k2 test <id> -- <perintah>`): dua jalan berturut-turut yang selesai tanpa dilihat, panelnya menunjukkan kegagalan jalan kedua.
- [x] Jalan yang ditonton selagi berlangsung tetap menampilkan kegagalannya seperti sekarang, saat berjalan dan setelah selesai.
- [x] Seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane standard: perbaikan kode viewer yang hanya membaca, murah dibatalkan; light butuh izin pemilik untuk menurunkan lane
- Jalan bersama 261210153701 dan 261210125601: berkasnya terpisah (viewer saja), tidak ada data atau berkas bernomor bersama
- Akar masalah ada di cache keluaran yang diurai per berkas: jalan yang sudah selesai selalu memakai kunci yang sama, jadi jalan kedua yang tak pernah dilihat ditumpuk di atas pengurai jalan pertama. Kunci cache harus membedakan jalan (misalnya waktu hasil yang dicatat k2 atau waktu ubah berkas), untuk jalan test_command dan jalan perintah sendiri
- Diralat: jalan bersama 261210153701 saja; 261210125601 menunggu keduanya
- 2026-12-10 may run beside 261210153701 (together in queue.yml): berkas terpisah (viewer saja; berkas perintah baru, tes anggaran mandor, CLAUDE.md, README), tanpa data atau berkas bernomor bersama
- Kunci jalan selesai memakai waktu hasil dan mtime berkas keluaran sekaligus: waktu hasil k2 hanya berketelitian detik, mtime membedakan dua jalan dalam detik yang sama

## Handoff
viewer/testruns.mjs: cache pengurai keluaran per berkas (readOutput) untuk jalan yang sudah selesai dulu memakai kunci tetap 'ended', sehingga jalan kedua yang tak pernah ditonton diurai di atas pengurai jalan pertama (berkas sama, inode sama, ukuran tidak menyusut). Kuncinya kini 'ended <waktu hasil> <mtime berkas>', untuk test_command dan perintah sendiri. Peralihan dari jalan yang ditonton ke selesai kini mengurai ulang berkas sekali; itu disengaja. Yang tidak boleh rusak: jalan hidup tetap memakai since (mtime berkas pid) dan dibaca bertahap.

## Review
- 2026-12-10 standard, round 1, at 60a0b26: passed.
  1: tes baru 'never saw it run' lewat k2 test pada salinan: lulus dengan perbaikan; dengan kunci dikembalikan ke 'ended' gagal (actual gagal-1, expected gagal-2). Tes memakai k2 test dan server viewer sungguhan, memeriksa output.groups API dan paneHtml (gagal-2, tanpa gagal-1)
  2: bagian perintah sendiri dijalankan terpisah (bagian test_command dimatikan) pada salinan tanpa perbaikan: gagal, gagal-1 tersisa; dengan perbaikan lulus
  3: tes 'a real k2 test run of TAP output shows box by box' dan 'an own command and a copy elsewhere' serta tes panel lain lulus pada salinan dengan perbaikan (5/5); jalur jalan hidup tetap memakai live.since, tidak berubah
  4: suite penuh lulus saat k2 submit pada isi yang sama (9a33d0ec2e), tidak dijalankan ulang sesuai brief
  note: tidak ada AGENTS.md; pemeriksaan lain di repo hanya npm test (= suite yang sama)

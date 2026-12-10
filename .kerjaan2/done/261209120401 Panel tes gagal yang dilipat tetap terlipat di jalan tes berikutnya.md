---
type: bug
priority: medium
lane: standard
blocked_by: []
related: [261209094001]
touches: [viewer/web/tests.js, viewer/web/app.js, tests/viewer.test.mjs]
created: 2026-12-09 12:04
---

## Background

Keadaan terbuka/terlipat panel Failed (foldShut) dan keluaran mentah (rawOpen) di tab Tests disimpan per jenis jalan, jadi terbawa ke jalan berikutnya: panel tes gagal yang dilipat pemilik di satu jalan tetap terlipat di jalan baru yang punya kegagalan baru. Masuk lewat tiket 261209080701; ditemukan worker 261209094001, yang memperbaiki hal serupa untuk kelompok.

Lahir dari tindak lanjut F1 tiket 261209094001.

## How to reproduce

1. Buka laci tiket yang punya jalan tes dengan tes gagal, tab Tests.
2. Lipat panel tes gagal (Failed), atau buka keluaran mentah.
3. Jalankan tes baru untuk tiket itu dengan kegagalan baru.
4. Panel tes gagal tetap terlipat (dan keluaran mentah tetap seperti pilihan lama) di jalan yang baru.

## Request

Pilihan melipat panel tes gagal dan membuka keluaran mentah hanya berlaku
untuk satu jalan tes, seperti pilihan buka/lipat kelompok: di jalan tes
baru, panel tes gagal kembali terbuka sehingga kegagalan baru terlihat.

## Done when

- [x] Panel tes gagal yang dilipat di satu jalan tes tampil terbuka lagi begitu jalan tes baru dimulai.
- [x] Keluaran mentah yang dibuka atau ditutup di satu jalan kembali ke keadaan bawaannya di jalan baru.
- [x] Di dalam satu jalan, pilihan itu tetap bertahan saat halaman diperbarui otomatis, juga melewati saat server sebentar masih menunjukkan hasil jalan sebelumnya.
- [x] Tes viewer membuktikan ketiganya, dan seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Handoff
Pilihan melipat panel Failed (foldShut) dan membuka keluaran mentah (rawOpen) di tab Tests kini milik satu jalan tes, seperti kelompok: carry() di viewer/web/tests.js menghapus foldShut[kind] dan rawOpen[kind] bersama groupOpen saat jalan yang ditampilkan berganti. paintTests() di app.js tidak lagi membaca keadaan details dari halaman tiap menggambar (itu mengembalikan pilihan lama ke jalan baru); pilihan dicatat saat ringkasannya diklik, di penangan klik dokumen, seperti baris kelompok. Yang tidak boleh rusak: pilihan bertahan saat digambar ulang dan saat server sesaat menunjukkan hasil jalan sebelumnya; elemen details baru dengan pilihan per jalan harus dicatat lewat klik, bukan dibaca balik dari DOM.

## Review
- 2026-12-10 standard, round 1, at 0418414: passed.
  1: Chromium tanpa layar (playwright) pada viewer dari worktree, papan coba: panel Failed dilipat, k2 test baru dijalankan, panel tampil terbuka lagi begitu jalan baru menunjukkan kegagalan.
  2: di jalan yang sama: keluaran mentah yang dibuka kembali tertutup begitu jalan baru mulai.
  3: dilipat/dibuka lalu 3,5 detik pembaruan otomatis: bertahan; dilipat lagi di tengah jalan baru, bertahan sampai 5 detik setelah jalan berakhir. Momen hasil jalan sebelumnya tidak teramati terpisah di peramban; ditutup tes carry (ended(1000) lalu ended(9000)).
  4: tes 'groups in the tests pane' memeriksa carry menghapus foldShut/rawOpen per jalan dan mempertahankannya dalam satu jalan; gagal pada carry lama. Suite lulus di k2 submit pada konten ini, tidak diulang.
  note: tiga asersi regex atas teks app.js hanya mengunci bentuk kode, bukan perilaku; perilaku dibuktikan di peramban. Repo tidak punya CI atau skrip lain selain npm test.

## Follow-ups
- F1 [ticketed] Panel tes gagal bisa menampilkan kegagalan jalan sebelumnya
  → 261210131301

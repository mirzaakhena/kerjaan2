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

- [ ] Panel tes gagal yang dilipat di satu jalan tes tampil terbuka lagi begitu jalan tes baru dimulai.
- [ ] Keluaran mentah yang dibuka atau ditutup di satu jalan kembali ke keadaan bawaannya di jalan baru.
- [ ] Di dalam satu jalan, pilihan itu tetap bertahan saat halaman diperbarui otomatis, juga melewati saat server sebentar masih menunjukkan hasil jalan sebelumnya.
- [ ] Tes viewer membuktikan ketiganya, dan seluruh tes lulus.

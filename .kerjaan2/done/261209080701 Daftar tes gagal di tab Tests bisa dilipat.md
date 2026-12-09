---
type: task
priority: medium
lane: light
blocked_by: []
related: []
touches: []
created: 2026-12-09 08:07
---

## Background

Di viewer, laci tiket punya tab Tests. Saat sebuah jalan tes gagal, tab itu menampilkan kotak merah berjudul "Failed · N" yang memuat setiap tes yang gagal beserta rincian galatnya (lokasi, jenis kegagalan, pesan, jejak tumpukan). Contoh nyata dari pemilik (2026-12-09, tiket nukitu 261208054705): lima tes gagal, dan rinciannya begitu panjang sehingga kotak merah memenuhi laci dan bagian lain harus digulir jauh.

Pemilik (2026-12-09): "Saya ingin bagian error result yang saya tunjuk anak panah kuning ini bisa collapse." Anak panah menunjuk judul "Failed · 5".

## Request

Kotak daftar tes yang gagal di tab Tests bisa dilipat dan dibuka lagi dengan mengklik judulnya.

## Done when

- [x] Mengklik judul "Failed · N" melipat kotak itu: judulnya tetap terlihat, daftar tes dan rinciannya tersembunyi; mengklik lagi membukanya.
- [x] Judul memberi tanda yang jelas bahwa ia bisa diklik dan apakah kotak sedang terlipat atau terbuka.
- [x] Kotak tetap dalam keadaan yang dipilih pemilik ketika tab diperbarui oleh kejadian langsung (tes baru, keluaran baru), tidak membuka atau menutup sendiri.
- [x] Tampilan lain di tab Tests tidak berubah.
- [x] Seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Handoff
Kotak 'Failed · N' di tab Tests kini elemen details/summary (viewer/web/tests.js), terbuka secara bawaan. Keadaan lipat disimpan per jenis jalan tes di TS.foldShut (app.js, disimpan sebelum tiap gambar ulang paintTests, sama seperti rawOpen), jadi kejadian langsung tidak membuka atau menutupnya. Panah bawaan summary menandai bisa diklik dan terlipat/terbuka. Tampilan lain tidak berubah; tes viewer diperbarui dengan penanda baru dan kasus terlipat.

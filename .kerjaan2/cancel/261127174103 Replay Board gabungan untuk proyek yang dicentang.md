---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: [261127174102]
related: []
touches: []
created: 2026-11-27 17:41
---

## Background

Replay Board (0.20.0) memutar seluruh riwayat satu papan dari `/api/p/<proyek>/history`, dengan jam yang melewati jeda sunyi dan tiket yang dipetakan menurut ID. Setelah Board bisa menampilkan banyak proyek (261127174102), replay harus mengikuti proyek yang dicentang.

Hal yang harus diperhatikan (bahan, bukan keputusan):
1. Riwayat beberapa proyek digabung dalam satu jam. Waktunya absolut, jadi urutannya benar, tetapi kunci tiket harus pasangan proyek + ID karena ID bisa sama antar-proyek.
2. Replay dimulai dari tiket pertama proyek yang paling tua. Jeda sunyi di antara proyek dilewati seperti jeda lain.
3. Mengubah centang selagi replay berjalan: replay dibangun ulang dari awal, atau dialog dikunci selama replay. Perlu dipilih dan ditulis.
4. Mengambil seluruh riwayat banyak proyek sekaligus bisa berat: satu permintaan gabungan, atau satu per proyek yang digabung di halaman.

## Request

Replay di Board gabungan memutar riwayat semua proyek yang dicentang dalam satu jam, dan di akhirnya papan sama dengan Board gabungan saat itu.

## Done when

- [ ] Dengan dua proyek atau lebih tercentang, Replay mulai dari papan kosong dan memutar kejadian semua proyek itu berurutan menurut waktu, dengan label proyek di kartu, dan di akhir isi tiap kolom sama dengan Board gabungan langsung.
- [ ] Dua proyek yang punya tiket dengan ID yang sama diputar sebagai dua kartu terpisah, masing-masing dengan riwayatnya sendiri; dibuktikan dengan tes.
- [ ] Mengubah centang selagi replay terbuka mengikuti aturan yang dipilih dan ditulis (bangun ulang atau dikunci), tanpa kartu dari proyek yang tidak dicentang.
- [ ] Play/pause, kecepatan, bilah geser, dan jam bertanggal bekerja seperti di replay satu proyek.
- [ ] docs/blueprint.md mencatat cara replay menggabungkan beberapa proyek.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- 2026-11-27 moved to cancel: Pemilik membatalkan Board gabungan semua proyek; replay gabungan ikut batal

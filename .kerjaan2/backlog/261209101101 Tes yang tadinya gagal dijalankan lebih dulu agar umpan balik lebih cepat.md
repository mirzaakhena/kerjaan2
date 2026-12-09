---
type: feature
priority: low
lane: standard
blocked_by: []
related: []
touches: []
created: 2026-12-09 10:11
---

## Background

Pemilik bertanya (9 Desember 2026): "Apakah saat ini, kalau ada (let say) 2
dari 10 test yang error, kemudian worker memperbaikinya 2 yang menyebabkan
error itu, lalu kemudian testernya hanya menjalankan 2 yang error itu saja atau
dia akan menjalankan semua test dari awal?"

Jawaban mandor dari kode: `k2 submit` selalu menjalankan seluruh perintah tes
proyek pada hasil gabungan dengan main, kecuali sudah ada jalan lengkap yang
lulus pada isi yang persis sama. Ini disengaja: perbaikan dua tes bisa
merusak delapan lainnya, dan tidak ada yang masuk main kecuali isi yang lulus
semua tes. Harganya waktu: di kerjaan2 sekali jalan penuh 7–9 menit.

Mandor menawarkan ide, dan pemilik setuju dicatat ("Ya. Boleh"): tes yang
gagal pada jalan sebelumnya dijalankan lebih dulu, baru sisanya, supaya
kegagalan yang sama ketahuan dalam hitungan detik, bukan setelah semua tes
selesai. Syarat bukti untuk masuk main tidak berubah: tetap seluruh tes
lulus pada isi yang sama.

Usulan mandor: nama tes yang gagal sudah terbaca dari keluaran TAP (tab Tests
di viewer, tiket 261208151201). Cara menjalankan sebagian tes berbeda per
alat tes, jadi perlu diputuskan bagaimana `k2` tahu perintahnya.

## Request

## Done when

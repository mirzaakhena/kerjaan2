---
type: task
priority: medium
lane: standard
labels: []
blocked_by: [261208180501]
related: [261208132801, 261202105201]
touches: []
created: 2026-12-08 13:56
---

## Background

Audit (`docs/audit-kemampuan.md`, keputusan K7): 1.628 asumsi untuk 665 tiket (2,45 per tiket); 85% konfirmasi diberikan borongan, 656 asumsi tidak pernah dilihat, hanya 2,4% dibatalkan. Contoh: tiket nukitu 261205063401 membawa empat asumsi teknis panjang (entity, data awal, `rules.ts:870-945`) yang tidak pernah dilihat walau tiketnya sudah masuk main.

Pemilik (2026-12-08): "Jujur sebenarnya saya cukup lelah untuk memahami asumsi. ... Terkadang poin-poin asumsi itu tenggelam dalam transkripmu yang cukup banyak sehingga membuat saya jadi malas duluan untuk membacanya."

Usulan pialang yang disetujui pemilik ("P7 Setuju"): jalur pertanyaan tetap seperti sekarang; asumsi tetap dicatat di tiket tetapi tidak lagi menunggu konfirmasi; asumsi teknis hanya untuk reviewer dan tidak pernah sampai ke pemilik; asumsi yang menyentuh hal bisnis (yang dilihat pengguna, uang, aturan layanan) disampaikan pialang dalam kata sehari-hari, pendek, di pesan tersendiri saat tiketnya masuk main: apa yang diasumsikan dan akibatnya bagi pemilik bila salah. Pemilik cukup bertindak bila ingin membatalkan. Terkait tiket 261208132801 (hanya keputusan bisnis yang ditanyakan).

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

---
type: task
priority: medium
lane: light
labels: []
blocked_by: [261208180501, 261208091101]
related: []
touches: [roles/planner.md]
created: 2026-12-08 15:35
---

## Background

Planner memecah tiket dengan lebih dari 8 butir Done when per hasil yang bisa dicoba sendiri; 367 dari 924 tiket di 13 papan dibuat planner. Contoh yang kurang mulus: nukitu 261207045603 (dashboard Admin tanpa dunia contoh), dibuat planner dengan memecah per aplikasi; latar belakangnya sendiri menyebut dunia contoh bersama dipakai ketiga aplikasi dan menunda bagian bersama ke tiket penyapuan terakhir. Satu butir Done when tiket Admin menjangkau berkas tes bersama itu, dan tiket ditolak tiga kali karenanya.

Pemilik (2026-12-08): "Saya mungkin melihatnya tiket ini besar, tetapi foreman/planner mungkin lebih tahu kalau tidak dipecah akan lebih baik. Tetapi ... terkadang foreman/planner kelihatannya juga tidak bisa menjamin diawal bahwasanya ada bagian yang dipakai bersama". Keputusan pemilik: "P20 -> b": pemecahan dipertahankan, dengan aturan fondasi planner yang sudah ada ("When a ticket hides groundwork inside a feature, split the groundwork out.") dipertajam: potongan yang berbagi berkas tidak dipisah; bagian bersama menjadi tiket fondasi lebih dulu, atau potongannya tetap satu tiket. Bukan aturan baru; berkas bersama yang baru ketahuan saat kode disentuh tetap lewat pertanyaan worker atau jalur keberatan.

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Aturan fondasi planner yang sudah ada ("When a ticket hides groundwork inside a feature, split the groundwork out.") dipertajam, bukan ditambah aturan baru: potongan yang berbagi berkas atau data bersama tidak dipisah; bagian bersama menjadi tiket fondasi yang dikerjakan lebih dulu, atau potongannya tetap satu tiket.

## Done when

- [x] Peran planner menyatakan: sebelum memecah tiket, planner memeriksa berkas dan data yang akan disentuh setiap potongan; potongan yang berbagi berkas atau data tidak dipisah: bagian bersama menjadi tiket fondasi lebih dulu (dengan `blocked_by` dari potongan lain), atau tiketnya tetap satu.
- [x] Tiket yang tetap satu karena alasan itu boleh melebihi 8 butir `Done when`, dengan alasan dicatat lewat `k2 decide`.
- [x] Kalimat yang ada diganti, bukan ditambah; yang diganti disebut di tiket, dan teks tetap dalam batas per pembaca dari tiket 261208180501.
- [x] Seluruh tes lulus.

## Out of scope

Berkas bersama yang baru ketahuan saat kode disentuh (tetap lewat pertanyaan worker atau jalur keberatan).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane light: mengganti satu kalimat di peran planner
- Menunggu 261208180501 (ruang kata) dan 261208091101 (rantai tiket teks aturan, tidak berjalan bersamaan)
- Kalimat 'When a ticket hides groundwork inside a feature, split the groundwork out.' di roles/planner.md diganti kalimat yang mewajibkan daftar berkas/data per potongan; potongan yang berbagi tidak dipisah, bagian bersama jadi fondasi dengan blocked_by, atau tiket tetap satu melebihi batas butir dengan k2 decide.

## Handoff
Satu kalimat aturan fondasi di roles/planner.md (bagian Dependencies) diganti: sebelum memecah, planner mendaftar berkas dan data tiap potongan; potongan yang berbagi tidak dipisah. Bagian bersama menjadi tiket fondasi lebih dulu (blocked_by dari yang lain), atau tiket tetap satu walau melebihi batas butir Done when, dengan alasan lewat k2 decide. Tidak ada aturan baru di tempat lain. Jangan merusak batas kata per pembaca (tes anggaran).

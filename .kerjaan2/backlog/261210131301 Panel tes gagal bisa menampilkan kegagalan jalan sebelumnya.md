---
type: bug
priority: medium
lane: standard
blocked_by: []
related: [261209120401]
touches: []
created: 2026-12-10 13:13
---

## Background

Cache keluaran yang sudah diurai per berkas di viewer/testruns.mjs (readOutput) tidak dibersihkan bila jalan tes sejenis berakhir sebelum viewer pernah melihatnya berjalan, sehingga output.groups dan panel tes gagal masih menunjukkan kegagalan jalan lama walau ekor keluarannya sudah benar. Terjadi bila tab Tests tidak dibuka selama jalan, atau jalan lebih singkat dari satu kali tengok. Langkah (ditemukan worker 261209120401 di papan coba): 1. Di papan dengan satu tiket, jalankan k2 test <id> dengan satu tes gagal bernama gagal-1, buka tab Tests tiket itu sampai gagal-1 tampil, lalu tutup laci. 2. Ubah tes agar yang gagal gagal-2, jalankan k2 test <id> lagi sampai selesai tanpa membuka tab Tests. 3. Buka tab Tests: panel tes gagal (dan /api/p/<papan>/tests/<id> output.groups) masih menunjukkan gagal-1, padahal ekor keluaran menyebut gagal-2.

Lahir dari tindak lanjut F1 tiket 261209120401.

## How to reproduce

## Request

## Done when

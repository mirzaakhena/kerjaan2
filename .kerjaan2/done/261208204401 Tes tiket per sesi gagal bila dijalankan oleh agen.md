---
type: bug
priority: high
lane: light
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 20:44
---

## Background

Sejak penjaga peran dipasang (2026-12-08 pagi), tes "tickets born in one session are listed together" gagal setiap kali seluruh tes dijalankan oleh worker atau reviewer, dan lulus bila dijalankan dari sesi mandor. Tes itu membuat tiket contoh dengan `k2 new` sambil membawa seluruh lingkungan agen yang menjalankannya, termasuk penanda peran worker; penjaga peran lalu menolak `k2 new` karena membuat tiket bukan hak worker. Tes-tes lain sudah membersihkan penanda itu. Mandor sudah memastikannya: tes itu gagal dengan penanda peran worker di lingkungannya dan lulus tanpanya. Akibatnya setiap worker gagal saat menyerahkan tiket: tiket 261208184401 (blueprint) berhenti karena ini.

Pemilik (2026-12-08) menyetujui perbaikan kilat ini didahulukan, lalu tiket blueprint dicoba lagi.

## How to reproduce

1. Di repo ini, jalankan tes itu saja dengan penanda peran worker di lingkungan: `K2_ROLE=worker K2_AGENT=x node --test --test-name-pattern="tickets born in one session" tests/k2.test.mjs`.
2. Tes gagal; tanpa `K2_ROLE` dan `K2_AGENT` tes yang sama lulus.

## Request

Tes itu memberi hasil yang sama, siapa pun yang menjalankannya: mandor, worker, atau reviewer.

## Done when

- [x] Tes "tickets born in one session are listed together" lulus bila dijalankan dengan penanda peran worker di lingkungannya (langkah di atas), dan tetap lulus tanpanya.
- [x] Tes lain yang menjalankan k2 dengan lingkungan proses apa adanya diperiksa; yang bisa gagal dengan cara yang sama diperbaiki juga, atau disebut di serah-terima mengapa aman.
- [x] Seluruh tes lulus saat diserahkan oleh worker.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Handoff
Tes 'tickets born in one session' memakai process.env mentah sehingga penanda worker ikut dan penjaga menolak k2 new; kini memakai cleanEnv() seperti tes lain. Spawn lain di kedua berkas tes sudah cleanEnv atau env eksplisit, jadi aman. Setelah main (perbaikan penjaga 261113205401) digabung, seluruh tes lulus di tangan worker.

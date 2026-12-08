---
type: task
priority: medium
lane: standard
labels: []
blocked_by: [261208132801]
related: []
touches: [core/cmd-record.mjs, core/cmd-board.mjs, viewer/snapshot.mjs, viewer/web/app.js, roles/planner.md, roles/worker.md, skills/kerjaan2/SKILL.md, tests/k2.test.mjs]
created: 2026-12-08 14:06
---

## Background

Audit (`docs/audit-kemampuan.md`, keputusan K8): 228 cek manual (butir Done when bertanda (owner)) diminta, hanya 66 dijawab (29%), 162 masih menunggu. Yang dijawab berguna: 8 dari 66 gagal (12%), mis. skeleto 261201133005, bilah atas terpotong di lebar ponsel, ditemukan pemilik pada 2 Desember tanpa tes otomatis yang menangkapnya.

Pemilik (2026-12-08) mengaku jarang sempat menjalankannya: "Tapi ya saya saja yang 'malas' mengerjakannya hahaha". Usulan pialang yang disetujui pemilik ("P8, setuju dengan rekomendasimu"): kotak masuk tetap satu; butir (owner) hanya ditulis bila pemilik menyetujuinya saat tiket direncanakan; cek manual yang tidak dijawab dalam beberapa hari setelah masuk main ditutup sebagai "tidak diperiksa", tercatat, tidak dianggap lolos. Terkait ide video langkah fitur (261208134101).

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Butir Done when bertanda (owner), yaitu pemeriksaan yang hanya bisa dilakukan orang, hanya ditulis bila pemilik menyetujuinya saat tiket direncanakan. Pemeriksaan tangan yang tidak dijawab dalam beberapa hari setelah tiketnya masuk main ditutup sebagai "tidak diperiksa": tercatat di tiket, tidak dianggap lolos, dan hilang dari kotak masuk.

## Done when

- [ ] Peran planner menyatakan: butir (owner) diajukan kepada pemilik saat perencanaan (Q3: setiap butir (owner) sebagai pertanyaan tersendiri kepada pemilik, dan jawabannya tercatat di tiket); tanpa persetujuan pemilik, butir itu ditulis ulang agar bisa diperiksa dengan menjalankan sesuatu, atau dibuang.
- [ ] Skill pialang, di bagian menulis tiket, menyatakan hal yang sama untuk tiket yang ia tulis sendiri, termasuk `k2 quick`.
- [ ] Pemeriksaan tangan yang belum dijawab 7 hari setelah tiketnya masuk main (Q1) berstatus "tidak diperiksa", tercatat di tiket beserta tanggalnya; butirnya tidak tercentang dan tidak dianggap lolos.
- [ ] Pemeriksaan "tidak diperiksa" tidak lagi muncul di `k2 inbox`, `k2 status`, `k2 next`, maupun hitungan viewer; aturan ini berlaku juga untuk pemeriksaan yang sudah menunggu sebelum perubahan ini: yang sudah lewat 7 hari langsung berstatus "tidak diperiksa" (Q2).
- [ ] Pemilik tetap bisa menjawab pemeriksaan "tidak diperiksa" belakangan (`k2 manual <id> ok|failed`), dengan akibat yang sama seperti sekarang.
- [ ] Teks aturan tetap dalam anggaran kata per pembaca; aturan yang diganti atau dipangkas disebut di tiket. Seluruh tes lulus.

## Out of scope

Langkah cek untuk setiap tiket yang selesai (pertanyaan pemilik yang masih terbuka di butir 8 definisi ulang); video langkah fitur (261208134101).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Berapa hari setelah tiket masuk main pemeriksaan tangan (butir bertanda (owner), mis. 'bilah atas tidak terpotong di ponsel') yang belum dijawab ditutup sebagai 'tidak diperiksa'? Kini hanya 66 dari 228 yang dijawab. A: 3 hari; kotak masuk cepat bersih, tetapi tiket yang masuk main Jumat bisa tertutup sebelum Anda sempat. B: 7 hari; selalu melewati satu akhir pekan. C: 14 hari; lebih longgar, kotak masuk lebih lama ramai. Rekomendasi B: sepekan cukup untuk satu putaran kerja Anda, dan yang tertutup tetap bisa dijawab belakangan.
  → B — 7 hari setelah tiket masuk main. (owner, 2026-12-08)
- Q2 [answered] Apakah penutupan 'tidak diperiksa' berlaku juga untuk sekitar 162 pemeriksaan tangan lama yang masih menunggu di 13 papan? A: ya; begitu versi baru terpasang, semua yang lewat batas hari langsung tertutup (tetap bisa dijawab belakangan); kotak masuk semua papan bersih seketika. B: hanya pemeriksaan yang lahir sesudah perubahan; tumpukan lama tetap sampai Anda jawab satu per satu. Rekomendasi A: tujuan keputusan Anda adalah pemeriksaan penting tidak tenggelam, dan 162 yang lama itulah tumpukannya.
  → A — berlaku juga untuk cek manual lama; yang lewat 7 hari langsung tertutup sebagai 'tidak diperiksa', tetap bisa dijawab belakangan. (owner, 2026-12-08)
- Q3 [answered] Bagaimana persetujuan Anda atas butir (owner) saat perencanaan terlihat? A: planner mengajukan tiap butir (owner) sebagai pertanyaan tersendiri ('tiket viewer ini butuh Anda melihatnya di ponsel; setuju?'), jawaban tercatat di tiket; jejak jelas, satu pertanyaan per butir. B: menyetujui usulan planner berarti menyetujui semua butir (owner) di dalamnya, asal disebut di baris tersendiri; tanpa pertanyaan tambahan, tetapi butir bisa tenggelam di usulan panjang seperti asumsi dulu. Rekomendasi A: masalah asalnya butir yang tidak Anda sadari, dan pertanyaan satu per satu sudah cara kerja tetap Anda.
  → A — setiap butir (owner) diajukan planner sebagai pertanyaan tersendiri; jawabannya tercatat di tiket. (owner, 2026-12-08)

## Decisions
- Lane standard: mengubah status pemeriksaan tangan yang tercatat di tiket dan kotak masuk.
- Berjalan satu per satu dengan tiket teks aturan lain lewat blocked_by: hampir semuanya mengubah skill pialang, yang saat perencanaan tinggal 179 kata dari 2.500 (2.321 terpakai); dua tiket yang berjalan bersamaan masing-masing akan mengira ruang itu miliknya. Rantai: 261208135601, 261208132801, 261208140601, 261208155401, 261208093001, 261208102901, 261127131301, 261208162001. Menunggu 261208132801: keduanya mengubah paragraf pertanyaan planner (butir (owner) diajukan sebagai pertanyaan).

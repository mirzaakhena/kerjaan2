---
type: task
priority: medium
lane: light
labels: []
blocked_by: [261208155401]
related: []
touches: [core/cmd-board.mjs, roles/planner.md, skills/kerjaan2/SKILL.md, tests/k2.test.mjs]
created: 2026-12-08 09:30
---

## Background

Sekarang setiap ide yang disebut pemilik langsung ditulis pialang sebagai tiket backlog dengan kontrak lengkap: latar belakang, permintaan, dan daftar Done when (median 6 butir per tiket di 13 papan, `docs/audit-kemampuan.md` [B5]). Ide yang belum matang ikut menanggung kontrak yang nanti harus ditulis ulang. Contoh: tiket 261202135501 ditulis 2 Desember, dilebarkan 7 Desember dengan laporan pialang nukitu, lalu ditulis ulang 8 Desember dengan masukan pemilik, sebelum pernah dikerjakan. Pelebaran 7 Desember juga memuat tambahan pialang sendiri (pemeriksaan otomatis lewat pengait) yang tidak diminta pemilik.

Pemilik (2026-12-08), saat mengaudit kemampuan "setiap ide bisa dicatat dulu dan dikerjakan pada waktu yang tepat": "Saya setuju pilihan kedua. Memang sebaiknya tiket dibacklog jangan terlalu diperlebar urusannya karena terkadang malah jadi berlebihan implementasinya (akibat tambahan-tambahan dari agen foreman yang tidak saya sadari sendiri). Tapi saya mengecualikan hal ini jika memang ide-ide dari foreman itu layak dimasukkan."

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

## Request

Ide di backlog cukup dicatat dengan judul dan latar belakang berisi kata-kata pemilik: apa masalahnya, dari mana asalnya, dan contohnya. Permintaan dan Done when ditulis saat tiket akan dibawa ke todo. Pialang tidak memperlebar ide pemilik dengan tambahannya sendiri tanpa disadari pemilik: tambahan pialang hanya masuk bila layak, ditandai sebagai usulan pialang, dan disebut kepada pemilik.

## Done when

- [x] Skill pialang menyatakan bahwa ide baru di backlog cukup berisi judul dan latar belakang dengan kata-kata pemilik; permintaan dan Done when ditulis saat tiket menuju todo.
- [x] Skill pialang menyatakan bahwa tambahan pialang pada ide pemilik hanya masuk bila layak, ditandai sebagai usulan pialang di tiket, dan disebut kepada pemilik saat ditambahkan.
- [x] Peran perencana menyatakan bahwa tiket backlog tanpa permintaan atau Done when dilengkapi sebelum masuk todo, dan isinya diajukan ke pemilik bersama usulan antrean.
- [x] Tiket backlog tanpa permintaan atau Done when tidak dianggap rusak oleh `k2`, dan tiket seperti itu tetap ditolak masuk todo.
- [x] Keluaran `k2 new` tidak lagi menyuruh mengisi semua bagian sekaligus.
- [x] Teks aturan tetap dalam anggaran kata; aturan yang diganti disebut di tiket. Seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane light: teks skill dan peran planner, satu baris keluaran k2 new.
- Berjalan satu per satu dengan tiket teks aturan lain lewat blocked_by: hampir semuanya mengubah skill pialang, yang saat perencanaan tinggal 179 kata dari 2.500 (2.321 terpakai); dua tiket yang berjalan bersamaan masing-masing akan mengira ruang itu miliknya. Rantai: 261208135601, 261208132801, 261208140601, 261208155401, 261208093001, 261208102901, 261127131301, 261208162001. Menunggu 261208155401: tiket cacat yang dibuat reviewer adalah tiket backlog ringkas, bentuk yang tiket ini tetapkan untuk semua ide backlog.
- Anggaran pialang: kalimat diringkas (tanpa mengubah aturan) di Tickets, sesi, keputusan, inbox, planner, viewer untuk memberi ruang aturan baru.

## Handoff
Ide baru di backlog cukup judul dan Background berisi kata pemilik; Request dan Done when ditulis saat menuju todo. Skill pialang (bagian Tickets) memuat aturan itu dan aturan tambahan pialang hanya bila layak, ditandai 'foreman's suggestion' dan disebut ke pemilik. Planner melengkapi tiket tipis sebelum todo dan mengajukannya bersama usulan antrean. k2 new backlog tidak lagi menyuruh mengisi semua bagian; k2 quick tetap. Kesiapan todo tidak diubah (tetap menolak tanpa Request/Done when). Anggaran kata skill dijaga dengan memangkas kalimat di bagian Tickets, keputusan, penolakan, viewer.

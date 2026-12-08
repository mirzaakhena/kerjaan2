---
type: task
priority: medium
lane: light
labels: []
blocked_by: [261208135601]
related: []
touches: [roles/worker.md, roles/planner.md, skills/kerjaan2/SKILL.md]
created: 2026-12-08 13:28
---

## Background

Memori proyek nukitu memuat aturan "Pertanyaan ke pemilik hanya untuk keputusan bisnis yang sungguh terbuka": hal yang jawabannya jelas, atau yang sebenarnya kewajiban teknis (mis. menjamin dua aksi bersamaan tidak sama-sama berhasil), diputuskan agen sendiri lalu dilaporkan. Asalnya: pemilik bingung saat ditanya soal Customer menarik Offer bersamaan dengan Mitra menerimanya (nukitu, 2026-12-04): "Kejadian ini tidak mungkin superposisi kan?"

Pialang mengusulkan aturan ini dijadikan standar kerjaan2 (2026-12-08). Pemilik: "Basically saya setuju terhadap 'tanyakan hanya keputusan bisnis yang benar-benar terbuka'."

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Pemilik hanya ditanya keputusan bisnis yang sungguh terbuka: hal yang dilihat atau dialami pengguna, uang, aturan layanan, atau cara kerja pemilik, yang jawabannya tidak bisa disimpulkan dari tiket, kode, atau keputusan yang sudah tercatat. Hal yang jawabannya jelas, dan kewajiban teknis (misalnya menjamin dua aksi bersamaan tidak sama-sama berhasil), diputuskan agen sendiri lalu dicatat.

## Done when

- [x] Peran worker menyatakan: `k2 ask` hanya untuk keputusan bisnis yang terbuka; kewajiban teknis dan hal yang jawabannya jelas diputuskan sendiri dan dicatat sebagai keputusan atau asumsi.
- [x] Peran planner menyatakan aturan yang sama, menggantikan "catat setiap celah sebagai pertanyaan"; celah teknis yang ia temukan ia putuskan sendiri dan ia catat sebagai keputusan di tiket (`k2 decide`), tidak di Done when (Q1).
- [x] Skill pialang menyatakan aturan yang sama untuk pertanyaan pialang sendiri kepada pemilik.
- [x] Teks itu memuat contoh nyata nukitu (Customer menarik Offer bersamaan dengan Mitra menerimanya) sebagai kewajiban teknis yang tidak ditanyakan, dan satu contoh keputusan bisnis yang tetap ditanyakan.
- [x] Teks aturan tetap dalam anggaran kata per pembaca; aturan yang diganti atau dipangkas disebut di tiket. Seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Celah teknis yang ditemukan planner (mis. 'dua uji tiket yang sama berjalan bersamaan: catatan kemajuan dipisah per jalan?') tidak lagi ditanyakan kepada Anda. Ke mana? A: planner memutuskan dan menulisnya di Done when; kontrak lengkap, tetapi Done when yang untuk orang non-teknis memuat hal teknis. B: planner memutuskan dan mencatatnya sebagai keputusan di catatan tiket, dibaca worker dan reviewer; kontrak tetap berbahasa bisnis, worker tidak menebak. C: dibiarkan untuk worker; worker memutuskan sendirian di tengah kerja. Rekomendasi B: catatan keputusan dibaca tepat oleh yang membangun dan yang memeriksa.
  → B — planner memutuskan dan mencatatnya sebagai keputusan di catatan tiket; kontrak tetap berbahasa bisnis. (owner, 2026-12-08)

## Decisions
- Lane light: hanya teks peran dan skill, murah dibatalkan.
- Berjalan satu per satu dengan tiket teks aturan lain lewat blocked_by: hampir semuanya mengubah skill pialang, yang saat perencanaan tinggal 179 kata dari 2.500 (2.321 terpakai); dua tiket yang berjalan bersamaan masing-masing akan mengira ruang itu miliknya. Rantai: 261208135601, 261208132801, 261208140601, 261208155401, 261208093001, 261208102901, 261127131301, 261208162001. Menunggu 261208135601 karena memakai definisi 'hal bisnis' yang sama di paragraf asumsi/pertanyaan peran worker dan planner.

## Handoff
Aturan bertanya ke pemilik kini hanya untuk keputusan bisnis terbuka, di worker.md, planner.md dan SKILL.md. Kewajiban teknis dan hal jelas diputuskan sendiri (k2 decide/assume); planner tidak lagi menulis celah teknis di Done when. Contoh nukitu (tarik Offer vs terima Mitra) dan contoh bisnis (refund biaya mitra) ada di ketiganya. Jangan hilangkan blok asumsi bisnis/teknis planner.

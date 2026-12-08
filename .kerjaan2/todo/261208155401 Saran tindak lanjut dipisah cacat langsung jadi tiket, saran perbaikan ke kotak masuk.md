---
type: task
priority: medium
lane: standard
labels: []
blocked_by: [261208140601]
related: [261208140601]
touches: [core/cmd-record.mjs, core/roles.mjs, core/cmd-board.mjs, roles/reviewer.md, roles/worker.md, skills/kerjaan2/SKILL.md, tests/k2.test.mjs]
created: 2026-12-08 15:54
---

## Background

Sekarang saran tindak lanjut reviewer masuk kotak masuk pemilik, lalu pemilik memutuskan dijadikan tiket atau ditolak. Di 13 papan: 255 saran, 183 menjadi tiket (72%), 17 ditolak, 55 masih menunggu (`docs/audit-kemampuan.md`, N8). Tidak ada tingkat prioritas; tanda asal hanya `related` di tiket baru dan "F1 → <tiket baru>" di tiket asal.

Pemilik (2026-12-08): "apakah ada prioritas level dalam saran tindak lanjut ini? Maksudku, untuk yang prioritasnya tinggi itu bisa langsung jadi tiket, dan tiket yang dibuat itu juga sebaiknya diberikan 'tanda', bahwasanya tiket ini lahir dari tindak lanjut tiket nomor sekian. Untuk tiket yang prioritasnya rendah, sebaiknya tetap ditawarkan saja, biarkan saja masuk ke inbox."

Usulan pialang yang disetujui pemilik ("P21a -> saya setuju"): pemisahnya jenis temuan, bukan prioritas. Cacat (bug, data salah hitung, celah keamanan, tes yang tidak menjaga apa-apa) langsung menjadi tiket backlog bentuk ringkas, dengan kata-kata reviewer dan satu kalimat asal di latar belakang ("Lahir dari tindak lanjut F<n> tiket <id>"), tanpa field baru. Saran perbaikan (tidak rusak, bisa lebih baik) tetap ditawarkan lewat kotak masuk. Tiket dari cacat tetap bisa dibatalkan seperti ide lain di backlog.

Keputusan terkait (pemilik, 2026-12-08, "P21b -> a"): hanya reviewer yang menulis saran tindak lanjut. Temuan worker di luar tiketnya (6 percobaan `k2 followup` oleh worker di 665 tiket, semua ditolak) ditulis di laporannya, lalu pialang memprosesnya dengan pemisahan yang sama: cacat menjadi tiket backlog bertanda asal, saran perbaikan ditawarkan lewat kotak masuk. Alasan: peran worker tetap sempit (pelaksana, bukan penilai), dan worker tidak bisa memindahkan sisa pekerjaannya sendiri ke tiket lain tanpa keputusan pemilik.

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Saran tindak lanjut reviewer dipisah menurut jenis temuan. Cacat (bug, data salah hitung, celah keamanan, tes yang tidak menjaga apa-apa) langsung menjadi tiket backlog ringkas, dengan kata-kata reviewer dan satu kalimat asal di latar belakang ("Lahir dari tindak lanjut F<n> tiket <id>"). Saran perbaikan (tidak rusak, bisa lebih baik) tetap ditawarkan lewat kotak masuk. Hanya reviewer yang menulis saran tindak lanjut; temuan worker di luar tiketnya ditulis di laporannya, lalu dipisah pialang dengan cara yang sama.

## Done when

- [ ] Reviewer bisa menyatakan sebuah saran tindak lanjut sebagai cacat; cacat itu menjadi tiket backlog (Q1: papan sendiri yang membuat tiket backlog dari tindak lanjut reviewer yang ditandai cacat; reviewer tetap tidak bisa menjalankan `k2 new`) berisi judul dan latar belakang dengan kata-kata reviewer dan kalimat asal, tanpa field baru, dan tiket asalnya mencatat nomor tiket baru itu.
- [ ] Cacat yang sudah menjadi tiket tidak muncul di kotak masuk sebagai saran yang menunggu; saran perbaikan tetap muncul seperti sekarang.
- [ ] Peran reviewer menjelaskan beda cacat dan saran perbaikan, dengan contoh dari daftar di atas.
- [ ] Laporan worker punya baris untuk temuan di luar tiketnya; skill pialang menyuruh memisahnya dengan cara yang sama: cacat menjadi tiket backlog bertanda asal, saran perbaikan dicatat sebagai saran tindak lanjut di tiket worker itu.
- [ ] Ringkasan pialang saat IDLE menyebut tiket backlog yang lahir dari cacat selama antrean itu berjalan.
- [ ] Teks aturan tetap dalam anggaran kata per pembaca; aturan yang diganti atau dipangkas disebut di tiket. Seluruh tes lulus.

## Out of scope

Tingkat prioritas pada saran tindak lanjut; saran tindak lanjut yang sudah ada di papan.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Cacat temuan reviewer (bug, salah hitung, celah keamanan, tes yang tidak menjaga apa-apa) langsung jadi tiket backlog; reviewer kini tak boleh membuat tiket. A: reviewer menandai tindak lanjut sebagai cacat dan papan sendiri membuat tiket backlog berkalimat asal; tak bergantung ingatan pialang, pagar peran tetap sempit. B: reviewer menandai, pialang membuat tiketnya dari laporan; tanpa kode baru, tetapi bisa terlewat bila sesi pialang diringkas. C: reviewer diberi izin membuat tiket; paling sederhana, pagar peran melonggar. Rekomendasi A: keadaan papan tersimpan di disk, bukan di ingatan sesi.
  → A — reviewer menandai tindak lanjut sebagai cacat; papan sendiri membuat tiket backlog berkalimat asal. (owner, 2026-12-08)

## Decisions
- Lane standard: tindak lanjut reviewer membuat tiket backlog sendiri, perlu reviewer.
- Berjalan satu per satu dengan tiket teks aturan lain lewat blocked_by: hampir semuanya mengubah skill pialang, yang saat perencanaan tinggal 179 kata dari 2.500 (2.321 terpakai); dua tiket yang berjalan bersamaan masing-masing akan mengira ruang itu miliknya. Rantai: 261208135601, 261208132801, 261208140601, 261208155401, 261208093001, 261208102901, 261127131301, 261208162001. Menunggu 261208140601: keduanya mengubah daftar kotak masuk dan tindak lanjut dari pemeriksaan yang gagal.

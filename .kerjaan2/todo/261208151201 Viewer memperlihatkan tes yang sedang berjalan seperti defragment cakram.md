---
type: feature
priority: medium
lane: standard
blocked_by: []
related: [261202135501, 261208143301, 261127174101]
touches: [viewer/snapshot.mjs, viewer/server.mjs, viewer/web/app.js, viewer/web/style.css, viewer/web/index.html, tests/viewer.test.mjs, docs/blueprint.md]
created: 2026-12-08 15:12
---

## Background

Pemilik (2026-12-08): "Saya merasa seharusnya tes viewer ini adalah milikmu (kerjaan2), bukan milik skeleto. Ini kesalahan saya saat berdialog dengan sesi skeleto saat itu. Intinya, as a user saya seringkali merasa proses stuck di in_progress tanpa tahu apa yang sedang terjadi. Padahal terkadang saya juga ingin ikut memantau apa yang sedang terjadi. Jadi mungkin kamu bisa take over instrumen itu, kamu bisa copy cara kerjanya untuk nanti diterapkan pada tester."

Sumber yang ditiru: tiket skeleto 261204091907 "Viewer tes yang berjalan langsung" (masuk main 4 Desember 2026): reporter node:test di skeleto-explorer (`packages/explorer/src/reporter.ts`, halaman `src/view/live.ts`) yang membuka halaman langsung lewat SSE selama `npm test` berjalan. Rancangan pemilik waktu itu: "kotak-kotak kecil per tes seperti defragment cakram, berwarna menurut status, dikelompokkan, panel rincian di bawah saat kotak diklik, panel khusus tes gagal, realtime lewat SSE, gulir otomatis." Cek manual pemilik di tiket itu tidak pernah dijalankan.

Yang sudah ada di kerjaan2 (catatan pialang): sejak 0.15.0 tab Control room menampilkan uji dari submit dan merge yang sedang berjalan (lama berjalan, lama sejak keluaran terakhir, ekor keluaran mentah), tetapi uji agen lewat `k2 test` tidak tampil, dan Control room bukan tab pertama sejak 27 November. Usulan pialang (belum diputuskan): kotak per tes butuh reporter yang mengenal pelari tesnya; kerjaan2 dipakai dengan perintah tes apa pun, jadi untuk pelari yang tidak dikenal tampilan tetap keluaran mentah. Terkait tiket agen tester dan agenda viewer (butir 4 dokumen definisi ulang).

Catatan pialang (urutan, 2026-12-08): kelompok viewer (261127174101, 261208151201, 261208163701); bentuk viewer menunggu keputusan pemilik di agenda butir 4 dokumen definisi ulang (audit K10, K11).

Catatan pialang (urutan, 2026-12-08): menampilkan tes agen butuh cara standar menjalankan tes (261202135501) lebih dulu.

Catatan pialang (2026-12-08, titipan sesi skeleto-205120): pemilik memutuskan di sesi skeleto bahwa tampilan tes langsung (reporter node:test di skeleto-explorer) dihapus dari Skeleto setelah kerjaan2 mengambil alih cara kerjanya ("A. Tapi tunggu kerjaan2 mengambilnya."); sementara itu kodenya tetap di repo Skeleto sebagai contoh. Saat tiket ini masuk main, kabari sesi Skeleto (atau catat untuk sesi skeleto berikutnya) supaya reporter itu dihapus di sana.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

(Ditulis planner dari Background, untuk disetujui pemilik.)

Pemilik bisa memantau tes yang sedang berjalan untuk sebuah tiket dari viewer, supaya tiket di in_progress atau review tidak lagi terasa macet tanpa tahu apa yang terjadi. Setiap jalan tes ikut tampil: tes submit dan merge, dan tes yang dijalankan agen lewat `k2 test` (termasuk perintah sendiri dan salinan di folder lain). Untuk keluaran berformat TAP, tampilannya meniru viewer tes Skeleto (tiket skeleto 261204091907): kotak kecil per tes seperti defragment cakram, berwarna menurut status, dikelompokkan, panel rincian saat kotak diklik, panel khusus tes gagal, langsung tanpa memuat ulang, dan gulir otomatis. Keluaran lain tetap tampil sebagai keluaran mentah.

## Done when

- [ ] Selama tes sebuah tiket berjalan, entah dari submit, merge, atau `k2 test` agen (termasuk `k2 test <id> -- <perintah>` dan `--dir`), kartunya di Board bertanda tes berjalan, dan mengeklik kartu itu membuka tampilan tes yang sedang berjalan di laci tiket (Q1).
- [ ] Untuk keluaran berformat TAP (Q2), setiap tes tampil sebagai satu kotak kecil berwarna menurut statusnya (berjalan, lulus, gagal, dilewati), dikelompokkan per berkas atau kelompok tes, dan kotak baru muncul selagi tes berjalan tanpa memuat ulang halaman.
- [ ] Mengeklik sebuah kotak membuka panel rincian di bawahnya: nama tes, lama berjalan, dan pesan galatnya bila gagal.
- [ ] Tes yang gagal juga terkumpul di satu panel tersendiri, terlihat tanpa mencari kotaknya.
- [ ] Tampilan menggulir sendiri mengikuti tes terbaru, dan berhenti menggulir sendiri selama pemilik menggulir ke tempat lain.
- [ ] Untuk keluaran lain, tampilan yang sama menunjukkan lama berjalan, lama sejak keluaran terakhir, dan ekor keluaran mentah.
- [ ] Saat jalan tes berakhir, tanda di kartu hilang dan tampilan yang masih terbuka menyebut hasilnya: lulus, gagal, atau kena batas waktu.
- [ ] Tes viewer menjalankan contoh keluaran TAP dan keluaran lain melewati tampilan ini, dan seluruh tes lulus.

## Out of scope

Menghapus reporter di repo Skeleto; agen tester (261208143301); mengubah cara `k2` menjalankan tes atau perintah tes proyek; membuang atau memindah Control room dan History (261127174101).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Di mana tampilan tes berjalan dibuka? Kini tes submit/merge hanya tampil di tab Control room, yang nasibnya belum diputuskan (audit K11). Contoh: worker tiket X menjalankan k2 test 5 menit; pemilik membuka viewer. (a) Dari Board: kartu X bertanda 'tes berjalan', diklik membuka tampilan tes di laci tiket; tetap ada bila Control room dibuang. (b) Di Control room: kerja lebih sedikit, tetapi pemilik pindah tab dan bagian ini ikut pindah bila Control room dibuang. (c) Halaman sendiri per tiket, ditautkan dari kartu: bisa di jendela lain, satu halaman lagi dirawat. Rekomendasi (a): pemilik memakai Board, dan K11 merekomendasikan satu halaman Board.
  → a — dari Board: kartu bertanda 'tes berjalan', diklik membuka tampilan tes di laci tiket. (owner, 2026-12-09)
- Q2 [answered] Keluaran tes mana yang digambar sebagai kotak per tes? kerjaan2 menerima perintah tes apa pun; kotak hanya bisa digambar bila nama dan hasil tiap tes terbaca. TAP = format teks standar, satu baris 'ok'/'not ok' per tes; node --test menulisnya sendiri bila keluaran ke berkas (dicoba di Node 22), banyak pelari lain punya opsinya. (a) TAP saja: papan ini dan proyek Node langsung dapat kotak; proyek lain bila perintah tesnya diberi opsi TAP, selain itu keluaran mentah. (b) node:test saja: lebih sempit, tidak lebih mudah. (c) TAP plus pembaca khusus pytest, jest dst.: tanpa mengubah perintah tes, tetapi tiap pembaca dirawat. Rekomendasi (a): satu pembaca format standar, sisanya tiket bila perlu.
  → a — TAP saja; keluaran lain tampil mentah; pembaca khusus menjadi tiket sendiri bila perlu. (owner, 2026-12-09)

## Decisions
- Lane standard: tampilan baru di viewer yang hanya membaca papan; tidak ada data papan atau uang yang bisa hilang
- Viewer membaca berkas progres yang sudah ditulis k2 di folder progress papan (<id>.log dan <id>.pid untuk test_command, <id>.own.log dan <id>.own.pid untuk perintah sendiri dan --dir); core/ dan perintah tes proyek tidak diubah. Penguraian keluaran dilakukan di viewer dan bertahap (hanya bagian baru berkas), karena keadaan langsung ditanyakan sekali per detik
- Hasil akhir sebuah jalan dibaca dari kejadian test terakhir di log tiket (exit, timedOut) dan dari <id>.own.json untuk jalan sendiri; berkas keluaran yang lulus dihapus k2, jadi kotak per tes tidak harus tersisa setelah jalan berakhir
- Setelah 261208163701: keduanya mengubah kartu Board di viewer/web/app.js, style.css dan tests/viewer.test.mjs; tidak dipasangkan. Tidak menunggu hasilnya (tidak ada blocked_by), hanya urutan antrean
- Mengabari sesi Skeleto bahwa reporternya boleh dihapus bukan tugas worker: pialang menyampaikannya ke pemilik saat tiket ini masuk main

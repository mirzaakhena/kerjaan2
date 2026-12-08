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

- [x] Selama tes sebuah tiket berjalan, entah dari submit, merge, atau `k2 test` agen (termasuk `k2 test <id> -- <perintah>` dan `--dir`), kartunya di Board bertanda tes berjalan, dan mengeklik kartu itu membuka tampilan tes yang sedang berjalan di laci tiket (Q1).
- [x] Untuk keluaran berformat TAP (Q2), setiap tes tampil sebagai satu kotak kecil berwarna menurut statusnya (berjalan, lulus, gagal, dilewati), dikelompokkan per berkas atau kelompok tes, dan kotak baru muncul selagi tes berjalan tanpa memuat ulang halaman.
- [x] Mengeklik sebuah kotak membuka panel rincian di bawahnya: nama tes, lama berjalan, dan pesan galatnya bila gagal.
- [x] Tes yang gagal juga terkumpul di satu panel tersendiri, terlihat tanpa mencari kotaknya.
- [x] Tampilan menggulir sendiri mengikuti tes terbaru, dan berhenti menggulir sendiri selama pemilik menggulir ke tempat lain.
- [x] Untuk keluaran lain, tampilan yang sama menunjukkan lama berjalan, lama sejak keluaran terakhir, dan ekor keluaran mentah.
- [x] Saat jalan tes berakhir, tanda di kartu hilang dan tampilan yang masih terbuka menyebut hasilnya: lulus, gagal, atau kena batas waktu.
- [x] Tes viewer menjalankan contoh keluaran TAP dan keluaran lain melewati tampilan ini, dan seluruh tes lulus.

## Out of scope

Menghapus reporter di repo Skeleto; agen tester (261208143301); mengubah cara `k2` menjalankan tes atau perintah tes proyek; membuang atau memindah Control room dan History (261127174101).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Di mana tampilan tes berjalan dibuka? Kini tes submit/merge hanya tampil di tab Control room, yang nasibnya belum diputuskan (audit K11). Contoh: worker tiket X menjalankan k2 test 5 menit; pemilik membuka viewer. (a) Dari Board: kartu X bertanda 'tes berjalan', diklik membuka tampilan tes di laci tiket; tetap ada bila Control room dibuang. (b) Di Control room: kerja lebih sedikit, tetapi pemilik pindah tab dan bagian ini ikut pindah bila Control room dibuang. (c) Halaman sendiri per tiket, ditautkan dari kartu: bisa di jendela lain, satu halaman lagi dirawat. Rekomendasi (a): pemilik memakai Board, dan K11 merekomendasikan satu halaman Board.
  → a — dari Board: kartu bertanda 'tes berjalan', diklik membuka tampilan tes di laci tiket. (owner, 2026-12-09)
- Q2 [answered] Keluaran tes mana yang digambar sebagai kotak per tes? kerjaan2 menerima perintah tes apa pun; kotak hanya bisa digambar bila nama dan hasil tiap tes terbaca. TAP = format teks standar, satu baris 'ok'/'not ok' per tes; node --test menulisnya sendiri bila keluaran ke berkas (dicoba di Node 22), banyak pelari lain punya opsinya. (a) TAP saja: papan ini dan proyek Node langsung dapat kotak; proyek lain bila perintah tesnya diberi opsi TAP, selain itu keluaran mentah. (b) node:test saja: lebih sempit, tidak lebih mudah. (c) TAP plus pembaca khusus pytest, jest dst.: tanpa mengubah perintah tes, tetapi tiap pembaca dirawat. Rekomendasi (a): satu pembaca format standar, sisanya tiket bila perlu.
  → a — TAP saja; keluaran lain tampil mentah; pembaca khusus menjadi tiket sendiri bila perlu. (owner, 2026-12-09)

## Assumptions
- A1 [business] Tes node:test yang tidak berada di dalam describe atau tes induk dikumpulkan dalam satu kelompok 'Outside any group'; tidak ada pengelompokan per berkas
  Why: Keluaran TAP node --test tidak menyebut berkas untuk tes yang lulus, jadi berkas tidak bisa dibaca dari keluaran; kelompok yang ada di TAP (describe, tes induk) dipakai
  If wrong: Kelompok per berkas butuh perintah tes yang menyebut berkas (misalnya satu jalan per berkas) atau pembaca khusus; tiket sendiri
- A2 [technical] node --test baru menulis sebuah tes setelah tes itu selesai, jadi selagi jalan berlangsung satu kotak berkedip di ujung mewakili tes yang sedang berjalan; bila TAP menulis '# Subtest' lebih dulu, kotak itu bernama
  Why: TAP tidak punya baris 'mulai' yang pasti; kotak berkedip tetap menunjukkan bahwa jalan hidup
  If wrong: Hapus kotak pengganti di viewer/web/tests.js (boxes)
- A3 [technical] Panel Tests bertanya ke /api/p/<papan>/tests/<id> sekali per detik selama terbuka, bukan lewat SSE; tanda di kartu tetap datang lewat kejadian live SSE
  Why: Server menguraikan hanya bagian baru berkas, jadi tanya per detik murah; SSE untuk semua halaman akan mengirim isi tes ke halaman yang tidak membukanya
  If wrong: Kirim keadaan tes lewat kejadian SSE baru per tiket
- A4 [technical] Baris 'ok' tanpa nomor sebelum ada baris khas TAP (TAP version, 1..N, ok bernomor, # Subtest) dianggap keluaran biasa
  Why: go test menulis 'ok  paket 0.2s'; tanpa aturan ini keluaran itu tergambar sebagai kotak
  If wrong: Longgarkan syarat di viewer/tap.mjs (line)
- A5 [business] Menggantikan A2 sebagai business: selagi node --test berjalan, satu kotak biru berkedip tanpa nama ('the next test, not reported yet') di ujung kotak mewakili tes yang sedang berjalan, karena node baru menulis sebuah tes setelah selesai; bila TAP menulis '# Subtest' lebih dulu, kotak itu bernama
  Why: TAP tidak punya baris 'mulai' yang pasti; tanpa kotak itu pemilik tidak melihat bahwa jalan masih hidup di antara dua tes
  If wrong: Hapus kotak pengganti di viewer/web/tests.js (boxes)
- A6 [business] Menggantikan A4 sebagai business: keluaran yang baris 'ok'-nya tanpa nomor sebelum ada baris khas TAP (TAP version, 1..N, ok bernomor, # Subtest) tampil sebagai keluaran mentah, bukan kotak; contohnya 'ok  paket 0.2s' dari go test
  Why: Tanpa aturan ini keluaran biasa yang kebetulan diawali 'ok' tergambar sebagai kotak palsu
  If wrong: Longgarkan syarat di viewer/tap.mjs (line)

## Decisions
- Lane standard: tampilan baru di viewer yang hanya membaca papan; tidak ada data papan atau uang yang bisa hilang
- Viewer membaca berkas progres yang sudah ditulis k2 di folder progress papan (<id>.log dan <id>.pid untuk test_command, <id>.own.log dan <id>.own.pid untuk perintah sendiri dan --dir); core/ dan perintah tes proyek tidak diubah. Penguraian keluaran dilakukan di viewer dan bertahap (hanya bagian baru berkas), karena keadaan langsung ditanyakan sekali per detik
- Hasil akhir sebuah jalan dibaca dari kejadian test terakhir di log tiket (exit, timedOut) dan dari <id>.own.json untuk jalan sendiri; berkas keluaran yang lulus dihapus k2, jadi kotak per tes tidak harus tersisa setelah jalan berakhir
- Setelah 261208163701: keduanya mengubah kartu Board di viewer/web/app.js, style.css dan tests/viewer.test.mjs; tidak dipasangkan. Tidak menunggu hasilnya (tidak ada blocked_by), hanya urutan antrean
- Mengabari sesi Skeleto bahwa reporternya boleh dihapus bukan tugas worker: pialang menyampaikannya ke pemilik saat tiket ini masuk main

## Handoff
Viewer kini punya tab Tests di laci tiket. Kartu Board bertanda 'tests running' selama live.tests memuat tiket itu (kini juga jalan perintah sendiri dan --dir), dan kliknya membuka tab itu. viewer/testruns.mjs membaca berkas progres yang sudah ditulis k2 (<id>.log/.pid, <id>.own.log/.own.pid, <id>.own.json, tanda run untuk submit) dan hasil dari kejadian test di log; viewer/tap.mjs mengurai TAP bertahap (hanya bagian baru berkas). viewer/web/tests.js menggambar panel dan murni, dites lewat vm. Jangan ubah nama atau isi berkas progres di core tanpa menyesuaikan testruns.mjs; core tidak diubah tiket ini.

## Review
- 2026-12-09 standard, round 1, at 782e3f1: sent back.
  Bug angka (butir 2): baris hitungan panel TAP membandingkan jumlah tes daun dengan rencana TAP tingkat atas. viewer/tap.mjs mengambil plan hanya dari '1..N' di kedalaman 0 (jumlah describe/tes tingkat atas), viewer/web/tests.js menulis '${total} reported of ${v.plan} planned' dengan total = jumlah kotak daun. Di repo percobaan (/tmp/k2-try-261208151201, test_command 'node --test t.test.mjs', 8 describe x 90 it) laci Tests menulis '720 reported of 8 planned'; jalan pertama (1 tes lepas + 2 describe) juga '... of 3 planned'. Ini terjadi pada setiap jalan node --test yang memakai describe atau subtes. Perbaikan: bandingkan dengan satuan yang sama (mis. '# tests N' dari ringkasan bila ada, atau hitung hasil tingkat atas terhadap plan), atau jangan tampilkan 'of N planned' bila hasil tingkat atas adalah kelompok; tambahkan tes yang memeriksa teks hitungan untuk TAP node dengan describe.
  Asumsi technical yang menyentuh apa yang pemilik lihat (butir 2 dan 6): A2 (kotak berkedip tanpa nama di ujung mewakili tes yang sedang berjalan, 'the next test, not reported yet') dan A4 (baris 'ok' tanpa nomor sebelum penanda TAP dianggap keluaran biasa, jadi keluaran itu tampil mentah, bukan kotak) menentukan apa yang tampil di halaman; aturan reviewer: asumsi seperti itu dicatat business supaya pemilik mendengarnya. Catat ulang A2 dan A4 sebagai business (A3, tanya per detik vs SSE, boleh tetap technical).
  1: terbukti di Chromium tanpa layar terhadap viewer dari worktree: selama k2 test, kartu in_progress berisi 'tests running · 4s', data-pane=tests, klik membuka ?t=..&pane=tests; selama k2 test --dir <salinan> -- <perintah> kartu juga bertanda dan laci menampilkan 'OWN COMMAND running'. Submit dan merge dinilai dari jalur kode bersama (runTests menulis <id>.pid yang sama) plus tes viewer yang memalsukan berkas pid/run; tidak dijalankan sungguhan di sini.
  2: di peramban kotak lulus/gagal/berjalan/dilewati tampil per describe, jumlah kotak naik 16 -> 19 -> 23 dalam 2 detik tanpa muat ulang; gagal karena bug angka dan A2 di atas.
  3: klik kotak gagal membuka panel di bawah kelompoknya: 'failed entri 7', 'jurnal · took 254 ms', pesan AssertionError 1 !== 2.
  4: panel 'Failed · 1' tampil di atas kotak dengan 'jurnal › entri 7' dan pesannya.
  5: 720 tes, viewport 700px: #tests-body scrollTop mengikuti (5/50, lalu 71/117); setelah roda ke atas tetap 0 dua detik kemudian sementara konten tumbuh (0/217), tombol 'Follow the newest test' muncul, diklik kembali ke 172/217.
  6: k2 test --dir -- 'echo ..; sleep ..' tampil 'Not TAP output: shown as it is', '8s', 'last output 5s ago', dan ekor 'memeriksa kas / masih jalan'; gagal karena A4 di atas.
  7: setelah jalan berakhir .card.testing hilang; laci yang terbuka menulis 'failed (exit 1) after 15s' (k2 test) dan API menyimpan exit 2 untuk jalan sendiri. Catatan: setelah semua jalan berakhir, jalan test_command selalu digambar di atas meski jalan sendiri yang baru saja ditonton, jadi hasil jalan sendiri ada di bagian kedua.
  8: suite lulus di submit pada 19d44d9ef0 (tidak dijalankan ulang). Catatan: tes submit/merge hanya mencocokkan sumber app.js dengan regex; tidak ada tes untuk teks hitungan 'reported of planned'. Tidak ada AGENTS.md; CLAUDE.md worktree dibaca, tidak ada CI atau skrip lain.
- 2026-12-09 standard, round 2, at de99066: passed.
  1: dibawa dari ronde 1 (kode kartu dan testruns.mjs tidak berubah); ronde ini kartu kembali bertanda dan membuka tab Tests selama k2 test. Submit/merge dinilai dari jalur runTests bersama plus tes viewer.
  2: angka diperbaiki: node --test 8 describe x 90 di peramban menulis '185 reported' saat berjalan dan '720 reported' di akhir, tanpa 'of 8 planned'; TAP datar tetap plan 3. Hitungan kelompok tak menghitung kotak berjalan. A2 diganti A5 [business].
  3: dibawa dari ronde 1, kode panel rincian tidak berubah.
  4: dibawa dari ronde 1, kode panel Failed tidak berubah.
  5: dibawa dari ronde 1, kode gulir tidak berubah.
  6: A4 diganti A6 [business]; kode keluaran mentah tidak berubah, bukti ronde 1 dibawa.
  7: urutan baru di peramban: setelah k2 test berakhir, 'failed (exit 1) after 23s · ended 2s ago' tampil di atas jalan sendiri yang berakhir 10 menit lalu.
  8: suite lulus di submit pada 7db022f423 (tidak diulang); tes baru memeriksa teks hitungan TAP node tanpa 'planned', '2 reported of 3 planned' untuk TAP datar, dan urutan jalan.
  note: A2 dan A4 masih tercantum technical, tetapi A5 dan A6 menyatakan menggantikannya sebagai business.

---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 15:12
---

## Background

Pemilik (2026-12-08): "Saya merasa seharusnya tes viewer ini adalah milikmu (kerjaan2), bukan milik skeleto. Ini kesalahan saya saat berdialog dengan sesi skeleto saat itu. Intinya, as a user saya seringkali merasa proses stuck di in_progress tanpa tahu apa yang sedang terjadi. Padahal terkadang saya juga ingin ikut memantau apa yang sedang terjadi. Jadi mungkin kamu bisa take over instrumen itu, kamu bisa copy cara kerjanya untuk nanti diterapkan pada tester."

Sumber yang ditiru: tiket skeleto 261204091907 "Viewer tes yang berjalan langsung" (masuk main 4 Desember 2026): reporter node:test di skeleto-explorer (`packages/explorer/src/reporter.ts`, halaman `src/view/live.ts`) yang membuka halaman langsung lewat SSE selama `npm test` berjalan. Rancangan pemilik waktu itu: "kotak-kotak kecil per tes seperti defragment cakram, berwarna menurut status, dikelompokkan, panel rincian di bawah saat kotak diklik, panel khusus tes gagal, realtime lewat SSE, gulir otomatis." Cek manual pemilik di tiket itu tidak pernah dijalankan.

Yang sudah ada di kerjaan2 (catatan pialang): sejak 0.15.0 tab Control room menampilkan uji dari submit dan merge yang sedang berjalan (lama berjalan, lama sejak keluaran terakhir, ekor keluaran mentah), tetapi uji agen lewat `k2 test` tidak tampil, dan Control room bukan tab pertama sejak 27 November. Usulan pialang (belum diputuskan): kotak per tes butuh reporter yang mengenal pelari tesnya; kerjaan2 dipakai dengan perintah tes apa pun, jadi untuk pelari yang tidak dikenal tampilan tetap keluaran mentah. Terkait tiket agen tester dan agenda viewer (butir 4 dokumen definisi ulang).

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

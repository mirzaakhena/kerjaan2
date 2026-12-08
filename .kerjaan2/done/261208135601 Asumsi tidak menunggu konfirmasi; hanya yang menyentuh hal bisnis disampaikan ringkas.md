---
type: task
priority: medium
lane: standard
labels: []
blocked_by: [261208180501]
related: [261208132801, 261202105201]
touches: [core/cmd-record.mjs, core/cmd-board.mjs, core/cmd-work.mjs, core/cli.mjs, viewer/snapshot.mjs, viewer/web/app.js, roles/worker.md, roles/planner.md, roles/reviewer.md, skills/kerjaan2/SKILL.md, tests/k2.test.mjs]
created: 2026-12-08 13:56
---

## Background

Audit (`docs/audit-kemampuan.md`, keputusan K7): 1.628 asumsi untuk 665 tiket (2,45 per tiket); 85% konfirmasi diberikan borongan, 656 asumsi tidak pernah dilihat, hanya 2,4% dibatalkan. Contoh: tiket nukitu 261205063401 membawa empat asumsi teknis panjang (entity, data awal, `rules.ts:870-945`) yang tidak pernah dilihat walau tiketnya sudah masuk main.

Pemilik (2026-12-08): "Jujur sebenarnya saya cukup lelah untuk memahami asumsi. ... Terkadang poin-poin asumsi itu tenggelam dalam transkripmu yang cukup banyak sehingga membuat saya jadi malas duluan untuk membacanya."

Usulan pialang yang disetujui pemilik ("P7 Setuju"): jalur pertanyaan tetap seperti sekarang; asumsi tetap dicatat di tiket tetapi tidak lagi menunggu konfirmasi; asumsi teknis hanya untuk reviewer dan tidak pernah sampai ke pemilik; asumsi yang menyentuh hal bisnis (yang dilihat pengguna, uang, aturan layanan) disampaikan pialang dalam kata sehari-hari, pendek, di pesan tersendiri saat tiketnya masuk main: apa yang diasumsikan dan akibatnya bagi pemilik bila salah. Pemilik cukup bertindak bila ingin membatalkan. Terkait tiket 261208132801 (hanya keputusan bisnis yang ditanyakan).

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Asumsi tetap dicatat di tiket, tetapi tidak lagi menunggu konfirmasi pemilik dan tidak lagi menumpuk di kotak masuk. Asumsi teknis hanya dibaca reviewer. Asumsi yang menyentuh hal bisnis (yang dilihat atau dialami pengguna, uang, aturan layanan) disampaikan pialang kepada pemilik dalam kata sehari-hari, pendek, di pesan tersendiri saat tiketnya masuk main: apa yang diasumsikan dan akibatnya bagi pemilik bila salah. Pemilik hanya bertindak bila ingin membatalkannya.

## Done when

- [x] Worker dan planner menandai setiap asumsi sebagai bisnis atau teknis saat mencatatnya (Q1: penulis menandainya sendiri, mis. satu tanda pada `k2 assume`), dan peran mereka menjelaskan bedanya dengan satu contoh masing-masing.
- [x] Asumsi teknis tidak muncul di `k2 inbox` dan tidak dihitung sebagai menunggu pemilik di `k2 status`, `k2 next`, maupun viewer; ia tetap terbaca di tiket dan tetap dibaca reviewer.
- [x] Saat tiket masuk main lewat `k2 land`, keluarannya mencantumkan asumsi bisnis tiket itu; skill pialang menyuruh menyampaikannya di pesan tersendiri, dalam kata sehari-hari: apa yang diasumsikan dan akibatnya bila salah, tanpa membuka dengan nomor tiket.
- [x] Asumsi bisnis tidak menunggu konfirmasi: setelah tiketnya masuk main, ia tidak muncul di kotak masuk sebagai butir yang menunggu.
- [x] Pemilik tetap bisa membatalkan asumsi apa pun kapan saja (`k2 overturn`), dan pembatalan tetap meninggalkan saran tindak lanjut seperti sekarang.
- [x] `k2 confirm` dibuang dari papan, skill, dan bantuan; asumsi lama yang berstatus belum dilihat tidak lagi tampil sebagai menunggu di mana pun, tetapi tetap terbaca di tiketnya dan tetap bisa dibatalkan (Q2); papan lama tetap terbaca tanpa galat.
- [x] Reviewer memperlakukan asumsi yang menyentuh hal bisnis tetapi dicatat sebagai teknis sebagai temuan yang menahan.
- [x] Teks aturan tetap dalam anggaran kata per pembaca; aturan yang diganti atau dipangkas disebut di tiket. Seluruh tes lulus.

## Out of scope

Cara menulis pertanyaan, pemeriksaan tangan, dan saran tindak lanjut (tiket 261202105201); bentuk tampilan asumsi di viewer selain hitungannya (sesi tampilan Board, 261208180002).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Siapa memilah asumsi bisnis (yang dilihat pengguna, uang, aturan layanan) dari asumsi teknis (mis. bentuk tabel)? A: worker/planner menandainya saat mencatat, reviewer menahan tiket bila asumsi bisnis ditandai teknis; yang paling tahu memilah, ada pemeriksa kedua. B: pialang membaca semua asumsi saat tiket masuk main dan memilih; worker tak berubah, tetapi sesi pialang membaca 2-3 asumsi per tiket tanpa pemeriksa. C: semua dianggap bisnis kecuali ditandai teknis; aman bila lupa, kotak masuk ramai lagi. Rekomendasi A: penulis asumsi paling tahu isinya, dan reviewer sudah membaca setiap asumsi.
  → A — penulis asumsi (worker/planner) menandai bisnis atau teknis; reviewer menahan tiket bila asumsi bisnis ditandai teknis. (owner, 2026-12-08)
- Q2 [answered] Nasib perintah konfirmasi asumsi dan 656 asumsi lama yang belum pernah dilihat di 13 papan? A: perintah dibuang, asumsi lama tidak lagi tampil menunggu (tetap ada di tiket, tetap bisa dibatalkan); kotak masuk langsung bersih, yang lama tidak Anda lihat. B: perintah dibuang, yang lama tetap tampil sampai Anda bereskan sekali borongan; satu sesi pembersihan. C: perintah tetap tanpa disebut di skill, yang lama tetap menunggu; dua cara hidup berdampingan. Rekomendasi A: keputusan Anda (asumsi tidak menunggu konfirmasi) wajar berlaku untuk yang lama, dan hanya 2,4% asumsi pernah dibatalkan.
  → A — perintah konfirmasi dibuang; asumsi lama tidak lagi tampil menunggu, tetap tersimpan di tiket dan tetap bisa dibatalkan. (owner, 2026-12-08)

## Decisions
- Lane standard: mengubah kotak masuk, land, dan hitungan viewer, perlu reviewer.
- Berjalan satu per satu dengan tiket teks aturan lain lewat blocked_by: hampir semuanya mengubah skill pialang, yang saat perencanaan tinggal 179 kata dari 2.500 (2.321 terpakai); dua tiket yang berjalan bersamaan masing-masing akan mengira ruang itu miliknya. Rantai: 261208135601, 261208132801, 261208140601, 261208155401, 261208093001, 261208102901, 261127131301, 261208162001. Tiket ini pertama di rantai; boleh berjalan di samping 261208153501 (hanya mengubah paragraf fondasi di peran planner, tiket ini tidak menyentuhnya), 261113211002 (penjaga peran, kode lain), dan 261208180001 (pengait awal sesi dan viewer server, kode lain).
- Jenis asumsi disimpan sebagai statusnya ([business]/[technical]) agar papan lama tetap terbaca tanpa kolom baru; status lama unseen/confirmed tetap diterima pembaca tetapi tidak lagi dihitung di mana pun. Asumsi tidak pernah masuk kotak masuk, juga sebelum land: yang bisnis disampaikan lewat keluaran land.
- Aturan yang diganti atau dipangkas: di SKILL.md, butir kotak masuk tidak lagi menyebut asumsi dan k2 confirm; ringkasan IDLE tidak lagi menyebut asumsi; butir asumsi yang dibatalkan kini menyebut k2 overturn kapan saja. Aturan baru: baris LAND (sampaikan asumsi bisnis), penjelasan --business/--technical di peran worker dan planner, temuan penahan di peran reviewer. Kata: pialang 2.348 dari 2.500; brief terpanjang (planner) 1.313 dari 1.500.

## Handoff
k2 assume kini wajib --business atau --technical; jenisnya menjadi status asumsi. Tidak ada asumsi yang menunggu pemilik: dibuang dari inbox, lencana ls/status/viewer, hitungan next, dan grup 'New assumptions' viewer; status lama unseen/confirmed tetap terbaca tapi tidak dihitung. k2 land mencetak blok BUSINESS ASSUMPTIONS setelah LANDED, dan skill menyuruh pialang menyampaikannya dalam pesan tersendiri. k2 confirm dibuang; overturn berlaku untuk asumsi berstatus apa pun kecuali yang sudah dibatalkan, tetap membuat follow-up. Reviewer menahan asumsi bisnis yang ditandai teknis. Jangan rusak: papan lama dengan [unseen]/[confirmed] harus terbaca, dan inbox tidak boleh memuat asumsi.

## Review
- 2026-12-09 standard, round 1, at 1817937: passed.
  1: tes 'an assumption is marked business or technical...' lulus (dijalankan di salinan): tanpa tanda/dua tanda ditolak, A1 [business] dan A2 [technical] tercatat; roles/worker.md dan roles/planner.md memuat beda dan satu contoh masing-masing (dibaca).
  2: tes yang sama: inbox 'Nothing waits', status/ls/next tanpa asumsi sebelum dan sesudah land, show tetap menampilkan A2. Viewer dinilai dengan membaca: snapshot.mjs hanya memakai C.badges dan C.inboxItems (keduanya diubah dan teruji), app.js membuang lencana, grup 'New assumptions' dan 'unseen' dari OPEN.
  3: tes yang sama dan 'a ticket without business assumptions lands with no word about them' lulus; land hanya satu jalur (cmd-work.mjs:837). Baris LAND di SKILL.md menyuruh pesan tersendiri, kata sehari-hari, tanpa membuka dengan nomor tiket (dibaca).
  4: tes pertama: setelah land dengan A1 bisnis, inbox 'Nothing waits'; inboxItems tidak lagi menambah asumsi.
  5: tes pertama (overturn A2 teknis -> F1 di inbox), tes 'confirm is gone' (overturn A1 unseen dengan --note, kedua kali ditolak), dan tes 'an overturned assumption and a failed manual check...' lulus.
  6: tes 'confirm is gone...' lulus: unknown command, help tanpa confirm, inbox/ls/status/next bersih dan exit 0 pada papan dengan [unseen]/[confirmed]; grep skills/roles/core tanpa k2 confirm.
  7: roles/reviewer.md di worktree memuat aturan blocking untuk asumsi bisnis yang ditandai technical (dibaca; teks aturan tidak bisa dijalankan).
  8: tes anggaran kata per pembaca (3 tes) lulus di salinan; aturan yang diganti tercatat di Decisions; seluruh tes lulus menurut k2 pada isi 0d5aa330ce (tidak diulang sesuai brief). Tidak ada CI/skrip lain di repo selain perintah tes.
  note: README.md (baris 80-82, 153-154) dan contoh 5 di skills/kerjaan2/explaining.md masih menyebut asumsi menunggu pemilik; dicatat sebagai F1. Tidak ada AGENTS.md; CLAUDE.md tidak dilanggar.

## Follow-ups
- F1 [open] README.md masih menggambarkan asumsi sebagai hal yang menunggu pemilik: baris 80-82 ('k2 inbox lists open questions, unseen assumptions, ...') dan baris 153-154 (Control room menampilkan 'new assumptions'); skills/kerjaan2/explaining.md contoh 5 menyebut 'one assumption about date formats' sebagai hal yang menunggu pemilik. Sejak tiket 261208135601 tidak ada asumsi yang menunggu; viewer/web/trail.js masih punya label 'assumption-confirmed' (aman untuk log lama). Perbarui teks README dan contoh explaining.md (perhatikan anggaran kata pialang).

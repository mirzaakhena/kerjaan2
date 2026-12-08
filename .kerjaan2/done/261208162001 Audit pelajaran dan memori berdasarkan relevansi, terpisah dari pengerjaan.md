---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: [261127131301]
related: []
touches: [core/cmd-board.mjs, core/cmd-record.mjs, skills/kerjaan2/SKILL.md, tests/k2.test.mjs]
created: 2026-12-08 16:20
---

## Background

Audit (`docs/audit-kemampuan.md`, K4 dan N9): `.kerjaan2/lessons.md` menyimpan 60 baris terakhir dan dicetak utuh ke setiap worker dan planner; di empat papan terbesar 1.298 sampai 1.549 kata, lebih panjang dari aturan worker (788 kata) dan di luar anggaran kata. Contoh di papan kerjaan2: 11 dari 25 pelajaran tentang galangan 3D; satu pelajaran basi ("Anggaran kata teks agen tinggal sekitar 2 kata", padahal kini 6.250).

Pemilik (2026-12-08): "Menurut saya harus ada review berkala terhadap 'lesson learn' ini. Jadi bukan diputuskan dari jumlah kata tetapi diputuskan dari relevansi. ... agent tidak perlu mengetahui yang yang tidak penting karena akan mengkontaminasi contextnya." "Audit ini bisa dilakukan secara terpisah dari pengerjaan project. Jadi bisa ada pilihan apakah mau menjalankan todo atau mengaudit 'lesson learn'. ... Dan audit ini bisa melibatkan user." "dalam hal ini claude juga punya memory. Saya merasa memory ini juga perlu diaudit secara berkala."

Bentuk yang disetujui pemilik ("P17 -> saya setuju bentuk yang kamu tawarkan"): pelajaran dirawat berdasarkan relevansi lewat audit terpisah dari pengerjaan; audit ditawarkan pialang saat papan kosong bila pelajaran melewati sekitar 400 kata (batas sebagai pemicu, bukan pemotong); pialang menilai tiap pelajaran (masih relevan, basi, digabung) dengan alasan satu baris, pemilik menyetujui secara keseluruhan dan hanya menilai satu per satu yang menyentuh cara kerja pemilik atau aturan bisnis; memori Claude proyek (`~/.claude/projects/<proyek>/memory/`) ikut diaudit dalam sesi yang sama, dengan pembagian: pelajaran untuk agen pekerja (jebakan proyek), memori untuk sesi pialang (cara kerja dan preferensi pemilik), satu fakta di satu tempat. Catatan: memori adalah fitur Claude Code, bukan milik papan.

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Pelajaran antartiket dirawat berdasarkan relevansi lewat audit yang terpisah dari pengerjaan, dan memori Claude proyek diaudit di sesi yang sama. Pialang menawarkan audit saat papan kosong bila pelajaran melewati sekitar 400 kata; batas itu pemicu, bukan pemotong.

## Done when

- [x] Saat `k2 next` berkata IDLE dan pelajaran papan melewati 400 kata, ia menambah satu baris yang menawarkan audit pelajaran beserta jumlah katanya; di bawah 400 kata baris itu tidak ada.
- [x] Skill pialang menjelaskan audit: tiap pelajaran dinilai (masih relevan, basi, digabung, atau dipindah ke dokumen proyek) dengan alasan satu baris; pemilik menyetujui secara keseluruhan dan hanya menilai satu per satu pelajaran yang menyentuh cara kerja pemilik atau aturan bisnis.
- [x] Skill pialang menyatakan bahwa memori Claude proyek diaudit di sesi yang sama, dengan pembagian: pelajaran untuk agen pekerja (jebakan proyek), memori untuk sesi pialang (cara kerja dan preferensi pemilik), satu fakta di satu tempat.
- [x] Audit juga bisa dijalankan kapan saja atas permintaan pemilik, tidak hanya saat ditawarkan.
- [x] `k2 learn` tidak lagi membuang pelajaran lama karena umurnya (batas 60 baris dibuang); pelajaran hanya hilang lewat audit (Q1).
- [x] Teks aturan tetap dalam anggaran kata per pembaca; aturan yang diganti atau dipangkas disebut di tiket. Seluruh tes lulus.

## Out of scope

Menjalankan audit atas pelajaran papan mana pun (audit papan ini sudah dilakukan pialang 8 Desember 2026); pelajaran yang ditulis reviewer atau worker tetap lewat `k2 learn` seperti sekarang.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Papan kini hanya menyimpan 60 pelajaran terakhir: yang ke-61 membuang yang tertua, apa pun isinya. Anda memutuskan pelajaran dirawat menurut relevansi lewat audit. A: batas 60 dibuang, pelajaran hanya hilang lewat audit; yang tua tapi penting tak terbuang diam-diam, tetapi bila audit tak pernah dijalankan daftar terus tumbuh dan dibaca tiap worker. B: batas 60 tetap sebagai pengaman di bawah audit; daftar tak pernah tak terbatas, pelajaran tua tetap bisa hilang tanpa dinilai. Rekomendasi A: penawaran audit muncul tiap IDLE selama daftar di atas 400 kata, jadi pertumbuhannya selalu terlihat.
  → A — batas 60 dibuang; pelajaran hanya hilang lewat audit. (owner, 2026-12-08)

## Assumptions
- A1 [unseen] Hasil audit diterapkan pialang dengan menyunting berkas pelajaran papan langsung lalu k2 commit-board; tidak ada perintah k2 baru untuk menghapus atau menggabung pelajaran.
  Why: Audit 8 Desember dikerjakan pialang dengan cara itu dan disetujui pemilik; prinsip pemilik: skill dan perintah se-ringan mungkin.
  If wrong: Tambah perintah k2 untuk menghapus atau mengganti pelajaran, dan sebut di skill.

## Decisions
- Lane standard: mengubah k2 next dan k2 learn.
- Berjalan satu per satu dengan tiket teks aturan lain lewat blocked_by: hampir semuanya mengubah skill pialang, yang saat perencanaan tinggal 179 kata dari 2.500 (2.321 terpakai); dua tiket yang berjalan bersamaan masing-masing akan mengira ruang itu miliknya. Rantai: 261208135601, 261208132801, 261208140601, 261208155401, 261208093001, 261208102901, 261127131301, 261208162001. Menunggu 261127131301: keduanya menambah baris di k2 next dan kalimat di skill pialang.
- Kalimat skill pialang yang dipangkas demi anggaran 2.500 kata: penjelasan bahwa sesi yang diringkas tidak kehilangan apa pun; 'k2 is on PATH while the plugin is enabled'; paragraf k2 ls --session dan k2 history (tetap ada di k2 help); '(it knows the code and the work in flight)' pada planner; daftar perintah yang ditolak di dalam agen; 'The session-start hook starts the read-only viewer'; pembuka explaining.md diringkas. Aturan tindakan tidak ada yang dibuang; skill kini 2.498 kata.

## Handoff
k2 learn tidak lagi membuang pelajaran lama (batas 60 dibuang, keputusan pemilik Q1); pelajaran hanya hilang lewat audit yang dijalankan pialang. k2 next di IDLE, di kedua jalannya (antrean kosong dan hanya menunggu pemilik), menambah satu baris berawalan 'Lessons:' dengan jumlah kata pelajaran bila lebih dari 400; cara hitungnya sama dengan pelajaran yang dicetak di brief. Skill pialang punya butir 'Auditing the lessons' (penilaian per pelajaran, persetujuan keseluruhan, memori Claude proyek di sesi yang sama). Untuk muat dalam 2.500 kata pialang, beberapa kalimat penjelas dipangkas. Jangan pindahkan baris tawaran keluar dari blok IDLE dan jangan kembalikan pembuangan otomatis.

## Review
- 2026-12-09 standard, round 1, at a5627ef: passed.
  1: tes 'IDLE offers a lessons audit...' lulus dan gagal pada cmd-board/cmd-record milik main (dibuktikan di salinan); di repo buangan 30 pelajaran (330 kata) k2 next IDLE tanpa baris, 71 pelajaran memunculkan 'Lessons: 781 words ... Offer the owner a lessons audit'. Hitungan sama dengan teks yang dicetak printLessons.
  2: dibaca: SKILL.md butir 'Auditing the lessons' memuat relevant/stale/merge/move to the project's docs dengan alasan satu baris, persetujuan keseluruhan, satu per satu hanya cara kerja pemilik atau aturan bisnis.
  3: dibaca: butir yang sama memuat audit memori Claude proyek di sesi yang sama, pembagian pelajaran (jebakan proyek untuk agen) dan memori (cara kerja dan preferensi pemilik untuk pialang), satu fakta di satu tempat.
  4: dibaca: pemicu 'when IDLE offers it or the owner asks'.
  5: tes 'k2 learn keeps every lesson' lulus dan gagal pada kode main; repo buangan: 71 kali learn -> 71 baris, kepala berkas tanpa batas 60; grep tak menemukan sisa LESSON_LIMIT.
  6: tes anggaran per pembaca (3 tes) lulus; skills/kerjaan2 2.498 kata (wc); semua kalimat yang dipangkas di diff tercantum di Decisions, dan ls --session/history masih ada di k2 help. Seluruh suite tidak dijalankan ulang sesuai brief (lulus pada 218ca20758).
  note: SKILL.md baris 116 lebih panjang dari bungkus baris sekitarnya (kosmetik). Tidak ada CI atau skrip pemeriksaan lain di repo selain tes.

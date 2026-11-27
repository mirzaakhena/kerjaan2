---
type: feature
priority: medium
lane: light
labels: []
blocked_by: []
related: [261127174101]
touches: [viewer/web/app.js, docs/blueprint.md, README.md, tests/viewer.test.mjs]
created: 2026-11-27 18:01
---

## Background

Pemilik paling sering memakai tab Board. Sekarang halaman proyek yang dibuka tanpa `?tab=` menampilkan Control room (docs/blueprint.md §12: "Ruang kendali (halaman utama)"). Keputusan pemilik (percakapan 27 November 2026): Board menjadi tampilan bawaan. Control room dan History tetap ada; rencana membuangnya ditunda (261127174101).

## Request

Membuka halaman proyek di viewer tanpa memilih tab langsung menampilkan Board.

## Done when

- [x] `/p/<proyek>/` tanpa `?tab=` menampilkan Board, dan tab Board tampil terpilih.
- [x] Alamat dengan `?tab=control` membuka Control room dan `?tab=history` membuka History, seperti sebelumnya; berpindah tab menulis alamat yang, bila dibuka ulang, kembali ke tab yang sama.
- [x] Urutan tab di bilah atas tetap Control room, Board, History.
- [x] docs/blueprint.md mendapat bagian baru yang mencatat bahwa Board menggantikan Ruang kendali sebagai halaman utama (mengganti §12 soal halaman utama), dan README menyesuaikan bila menyebutnya.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Urutan tab di bilah atas: (a) tetap Control room, Board, History seperti sekarang; (b) Board pindah ke depan: Board, Control room, History. Saya sarankan (a): perubahan paling kecil, dan 261127174101 kelak mungkin membuang dua tab lainnya. Jawaban ini juga menghapus 'kecuali pemilik memutuskan lain' dari Done when 3.
  → Tetap: Control, Board, History (Recommended) (owner, 2026-11-27)

## Assumptions
- A1 [confirmed] Alamat Board tidak memuat ?tab= (tab bawaan tidak ditulis, seperti Control room sekarang); Control room menulis ?tab=control; alamat lama dengan ?tab=board tetap membuka Board.
  Why: go() di app.js sudah menghilangkan tab bawaan dari alamat; aturan itu cukup diikutkan ke bawaan baru
  If wrong: Tulis ?tab=board juga di go()
  Confirmed by owner, 2026-11-27

## Decisions
- Lane light: satu nilai bawaan tab di app.js dan teks dokumen, mudah dibatalkan

## Handoff
Tab bawaan viewer kini Board: read() di viewer/web/app.js jatuh ke 'board', dan go() hanya menghilangkan ?tab= untuk board, jadi Control room menulis ?tab=control. Urutan tab tidak berubah. ?tab=board lama tetap membuka Board. Blueprint mendapat bagian baru yang mengganti §12 soal halaman utama; README disesuaikan. Jangan kembalikan bawaan ke control tanpa mengubah kedua tempat itu.

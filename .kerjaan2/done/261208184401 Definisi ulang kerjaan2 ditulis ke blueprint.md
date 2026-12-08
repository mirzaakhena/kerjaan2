---
type: task
priority: medium
lane: light
labels: []
blocked_by: []
related: []
touches: [docs/blueprint.md]
created: 2026-12-08 18:44
---

## Background

Pada 8 Desember 2026 pemilik dan pialang mendefinisikan ulang kerjaan2 dari dasar, butir demi butir, di dokumen "Definisi ulang kerjaan2" (https://claude.ai/artifact/S3byDak6GTD4y62QafH7dD): apa dan gunanya, 21 kemampuan inti dengan status audit masing-masing, prinsip peran, model per peran, interaksi pemilik, enam status, keputusan agenda pendukung (A4-1 sampai A4-6), serah-terima antar sesi mandor, dan arah repo baru. Di akhir dokumen disepakati: "Setelah semuanya disepakati, definisi ini ditulis ke blueprint repo lewat tiket." Tiket-tiket pelaksanaannya sudah ada di backlog; tiket ini hanya menulis definisi dan keputusannya ke `docs/blueprint.md` (bagian baru, dalam bahasa Indonesia), supaya sesi mana pun membacanya tanpa akses ke dokumen itu. Nama baru diturunkan prioritasnya oleh pemilik.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

Sumber di repo: `docs/audit/definisi-ulang-2026-12-08.md` (commit d860d72), salinan dokumen claude.ai revisi 43 yang diambil mandor pada 8 Desember 2026.

## Request

Definisi ulang kerjaan2 dari 8 Desember 2026 ditulis ke `docs/blueprint.md` sebagai bagian baru berbahasa Indonesia, dengan sumber `docs/audit/definisi-ulang-2026-12-08.md`, supaya sesi mana pun membacanya tanpa dokumen claude.ai. Bagian itu mencatat keputusan apa adanya sebagai keputusan pemilik dan menyebut bagian blueprint lama yang digantinya.

## Done when

- [x] `docs/blueprint.md` punya bagian baru (di akhir, mengikuti kaidah bahwa bagian yang lebih akhir mengganti yang lebih awal) yang memuat: apa dan gunanya; masalah bila tidak dipakai; kemampuan inti dengan status audit masing-masing; prinsip peran; model per peran; interaksi pemilik; enam status; keputusan agenda pendukung A4-1 sampai A4-6; catatan untuk peran planner; serah-terima antar sesi mandor; arah repo baru (nama baru diturunkan prioritasnya).
- [x] Setiap keputusan ditulis dengan tanggal dan, bila ada di sumber, kata-kata pemilik; yang di sumber masih belum diputuskan ditulis sebagai belum diputuskan. Tidak ada keputusan atau tafsiran yang tidak ada di sumber.
- [x] Bila sebuah keputusan mengganti bagian blueprint yang lebih awal, bagian lama itu disebut (mis. A4-2 mengganti keputusan 0.10.0 tentang tinjauan integrasi; A4-5 mengganti anggaran total 6.250 kata).
- [x] Setiap keputusan yang dilaksanakan tiket menyebut nomor tiketnya seperti di sumber; keputusan tanpa tiket ditandai begitu.
- [x] Bagian itu menunjuk ke `docs/audit/definisi-ulang-2026-12-08.md` sebagai sumber lengkap.
- [x] Seluruh tes lulus.

## Out of scope

Melaksanakan keputusan itu sendiri (tiket masing-masing); mengubah sumber `docs/audit/definisi-ulang-2026-12-08.md`, `docs/audit-kemampuan.md`, atau `CLAUDE.md`.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane light: hanya teks dokumen di blueprint
- Paling depan di antrean: tiket pertama yang menulis ke docs/blueprint.md (keputusan pemilik). Tiket antrean yang menambah bagian blueprint (261208180501, 261208175101, 261208174501; 261202135501 dan 261208104301 lewat rantainya) diberi blocked_by ke tiket ini supaya tidak berjalan bersamaan dengannya. 261113205401 tidak menulis blueprint dan bisa berjalan di sampingnya

## Handoff
Menambah satu bagian di akhir docs/blueprint.md: definisi ulang kerjaan2 8 Desember 2026 (apa/gunanya, 21 kemampuan, peran, model, status, A4-1..A4-6, serah-terima, repo dan nama baru), bersumber docs/audit/definisi-ulang-2026-12-08.md. Hanya dokumen; tidak ada kode. Tidak ada tafsiran di luar sumber; A4-2 mengganti keputusan 0.10.0, A4-5 mengganti anggaran 6.250. Jangan ubah sumber atau CLAUDE.md.

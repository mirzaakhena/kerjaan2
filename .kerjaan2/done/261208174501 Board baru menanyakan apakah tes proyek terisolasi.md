---
type: task
priority: medium
lane: standard
labels: []
blocked_by: [261208184401]
related: []
touches: [core/cmd-board.mjs, core/board.mjs, core/ticket.mjs, core/util.mjs, viewer/web/app.js, README.md, docs/blueprint.md, tests/k2.test.mjs]
created: 2026-12-08 17:45
---

## Background

`parallel_tests` bernilai `false` di ketiga belas papan pemilik (`docs/audit-kemampuan.md` [I]): nilai bawaan saat `k2 init`, tidak pernah ditanyakan atau ditinjau. Akibatnya semua tes antre satu kunci, walau sebagian proyek mungkin sudah bisa menjalankan tes bersamaan (dugaan pialang: k2-akunting dengan tes 2 detik dan skeleto 16 detik; nukitu butuh isolasi port dan database per worktree lewat `K2_SLOT` atau Docker).

Pemilik (2026-12-08): "Jujur, mengetahui soal fakta bahwasanya selama ini `parallel_tests` masih false adalah sungguh-sungguh mengecewakan tapi sekaligus menjadi harapan bagi saya." Usulan pialang yang disetujui pemilik bersama A4-1: saat papan dibuat, `k2` menanyakan apakah tes proyek terisolasi, bukan diam-diam mengisi `false`. Catatan pialang: `worktree_teardown` (kosong di 13 papan; audit K12 mengusulkan dibuang) justru dibutuhkan untuk mematikan container per worktree; sebaiknya tidak dibuang. Mengubah setelan papan proyek lain dilakukan dari sesi proyek masing-masing.

Keputusan terkait (pemilik, 2026-12-08, "A4-6", audit K12): field `labels` dibuang (diisi di 180 tiket, tidak dibaca kode mana pun; tiket lama yang memuatnya tetap terbaca); `strict_paths` (kosong di 13 papan) ditanyakan sekali saat papan dibuat bersama pertanyaan isolasi tes; `worktree_teardown` dan `priority` dipertahankan.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Saat papan dibuat, `k2` tidak lagi diam-diam mengisi `parallel_tests: false` dan `strict_paths: []`: pemilik ditanya sekali apakah tes proyeknya terisolasi dan path mana yang selalu strict. Sampai dijawab, papan bekerja aman seperti sekarang. Field `labels` dibuang dari tiket baru (keputusan A4-6); `worktree_teardown` dan `priority` tetap.

## Done when

- [x] Papan baru dari `k2 init` mencatat bahwa isolasi tes dan `strict_paths` belum dijawab pemilik, dan pertanyaannya sampai ke pemilik lewat satu baris OWNER di `k2 next` yang muncul sampai `settings.yml` diisi (jawaban Q1); `k2 init` tetap tidak bertanya dan teks mandor tidak berubah. Baris itu menjelaskan dalam kata biasa arti "terisolasi" (tes di dua worktree bisa berjalan bersamaan tanpa berbagi port, database, atau berkas, mis. lewat `K2_SLOT` atau Docker) dan arti `strict_paths`, masing-masing dengan contoh.
- [x] Selama belum dijawab, papan bekerja seperti sekarang: tes antre satu kunci dan tidak ada path strict.
- [x] Setelah jawaban tertulis di `settings.yml`, pertanyaan itu tidak muncul lagi.
- [x] Papan yang sudah ada juga ditanya, sekali per papan, lewat baris OWNER yang sama di sesi proyeknya sendiri, sampai pemilik menjawab (jawaban Q2). Pengingat itu bisa memuat pertanyaan setelan lain (tiket 261208104301 menambahkan pertanyaan model).
- [x] `labels` dibuang: `k2 new` tidak lagi menerima `--labels`, tiket baru tidak menulis `labels:`, viewer tidak lagi menampilkannya; tiket lama yang memuatnya tetap terbaca tanpa galat.
- [x] README dan blueprint mencatat keputusan A4-6 dan pertanyaan isolasi tes (keputusan pemilik 8 Desember 2026).
- [x] Ada uji otomatis untuk papan baru yang belum dijawab, yang sudah dijawab, papan lama, dan tiket lama dengan `labels`; seluruh tes lulus.

## Out of scope

Mengubah `settings.yml` papan proyek lain (dilakukan dari sesi proyek masing-masing); membuat isolasi tes itu sendiri (Docker, port per slot); membuang `worktree_teardown` atau `priority`.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Bagaimana papan baru menanyakan isolasi tes dan strict_paths? k2 init dijalankan mandor di Bash, tidak bisa bertanya langsung. (a) k2 init menandai keduanya belum dijawab; k2 next mencetak satu baris OWNER sampai settings.yml diisi, sehingga pertanyaan sampai lewat jalur pertanyaan pemilik yang sudah ada (saat papan kosong). Teks mandor tidak berubah, jadi tiket ini bisa berjalan bersamaan dengan tiket teks aturan. (b) k2 init menolak berjalan tanpa --parallel-tests dan --strict-paths, dan skill mandor menyuruh bertanya dulu: pertanyaan datang lebih awal, tetapi tiket ini menjadi tiket teks aturan dan masuk rantai yang berjalan satu per satu. Rekomendasi (a).
  → a — k2 init menandai keduanya belum dijawab; k2 next mengingatkan lewat baris OWNER sampai dijawab. (owner, 2026-12-08)
- Q2 [answered] Apakah papan yang sudah ada ikut ditanya? Ketiga belas papan pemilik memuat parallel_tests: false yang diisi k2 init tanpa pernah ditanyakan. (a) Ya, sekali: k2 next di papan lama juga mencetak baris OWNER yang sama sampai pemilik menjawab dari sesi proyek itu; pemilik meninjau setiap papan, sekali per papan. (b) Tidak: hanya papan baru; papan lama diubah pemilik sendiri bila ingat. Rekomendasi (a): fakta bahwa setelan itu tidak pernah ditinjau adalah alasan tiket ini; pertanyaannya hanya muncul di sesi proyek itu sendiri.
  → a — papan lama juga ditanya, sekali per papan, di sesi proyeknya sendiri. (owner, 2026-12-08)

## Assumptions
- A1 [unseen] Tiket lama yang memuat labels tetap menyimpan baris labels saat k2 menulis ulang tiket itu; hanya tiket baru yang tidak lagi memilikinya
  Why: Keputusan A4-6 membuang field, bukan menghapus data di 180 tiket; menyimpan baris lama tidak merugikan dan tidak dibaca kode mana pun
  If wrong: Hapus OLD_KEYS di core/ticket.mjs agar baris labels hilang saat tiket ditulis ulang, dan ubah satu asersi di tes labels
- A2 [unseen] Jawaban pemilik dicatat dengan menambah nama setelan ke daftar answered: di settings.yml; nama yang belum ada di sana terus ditanyakan
  Why: Papan lama sudah memuat parallel_tests: false, jadi nilai saja tidak bisa membedakan jawaban dari bawaan; perlu penanda terpisah
  If wrong: Ganti penanda answered: dengan cara lain di unansweredSettings (core/board.mjs) dan template k2 init

## Decisions
- Lane standard: mengubah k2 init, k2 next, dan format tiket (labels) beserta viewer; bukan hanya teks
- Tidak menunggu apa pun dan tidak mengubah teks aturan bila Q1 dijawab (a): bisa berjalan bersamaan dengan tiket kode lain. Berbagi baris setelan bawaan dengan 261208104301; itu bentrok berkas biasa, diselesaikan antrean merge
- Menunggu 261208184401: keduanya menulis bagian baru docs/blueprint.md, dan tiket definisi ulang ditulis lebih dulu (keputusan pemilik)

## Handoff
settings.yml mendapat daftar answered:. OWNER_SETTINGS di core/board.mjs memuat setelan yang hanya bisa dipilih pemilik (kini parallel_tests dan strict_paths); k2 next (settingsLine di cmd-board.mjs) mencetak satu baris OWNER untuk setiap nama yang belum ada di answered:, juga di papan lama yang tidak punya daftar itu. nextActions tidak diubah, jadi hook awal sesi dan viewer tidak melihat baris ini. Nilai bawaan tetap aman (tes bergiliran, tanpa path strict). labels keluar dari FM_KEYS dan opsi CLI; tiket lama tetap menyimpan barisnya lewat OLD_KEYS. Tiket 261208104301 (pertanyaan model) cukup menambah entri di OWNER_SETTINGS.

## Review
- 2026-12-08 standard, round 1, at 61d2f9d: passed.
  1: tes 'not yet answered' lulus (repo dari k2 init asli: answered: [] dan catatan belum dijawab; OWNER settings.yml menjelaskan terisolasi dengan K2_SLOT/Docker dan strict_paths dengan contoh); k2 next di salinan sama; diff skills/roles/agents/hooks kosong.
  2: tes yang sama: brief worker 'Test runs take turns across worktrees', brief planner 'strict_paths: []'; DEFAULTS tetap false dan [].
  3: tes 'holds the answers' lulus (bentuk [..] dan '- x'; sebagian dijawab hanya menanyakan sisanya); di salinan, setelah answered: diisi k2 next hanya IDLE.
  4: di salinan, settings.yml lama tanpa answered: memunculkan baris OWNER yang sama; tes 'made before the question existed' lulus; daftar dari OWNER_SETTINGS.
  5: tes k2 dan viewer soal labels lulus (--labels dan set labels=x ditolak, tiket baru tanpa labels:, tiket lama terbaca dan barisnya tetap, app.js tanpa labels); grep core/viewer hanya sisa OLD_KEYS/LIST_KEYS.
  6: dibaca di diff: README dan bagian baru blueprint mencatat A4-1, A4-6, Q1, Q2 dan worktree_teardown dipertahankan.
  7: lima tes baru dijalankan per nama, lulus; suite penuh tercatat lulus pada e48d8b9f38 (tidak diulang).
  note: tidak ada AGENTS.md, skrip, atau CI selain perintah tes. k2 init tak boleh dijalankan peninjau; dibuktikan lewat tes. 'Satu baris OWNER' dicetak sebagai satu entri OWNER bertubuh beberapa baris.

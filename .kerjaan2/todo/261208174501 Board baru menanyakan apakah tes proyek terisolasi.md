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

- [ ] Papan baru dari `k2 init` mencatat bahwa isolasi tes dan `strict_paths` belum dijawab pemilik, dan pertanyaannya sampai ke pemilik lewat satu baris OWNER di `k2 next` yang muncul sampai `settings.yml` diisi (jawaban Q1); `k2 init` tetap tidak bertanya dan teks mandor tidak berubah. Baris itu menjelaskan dalam kata biasa arti "terisolasi" (tes di dua worktree bisa berjalan bersamaan tanpa berbagi port, database, atau berkas, mis. lewat `K2_SLOT` atau Docker) dan arti `strict_paths`, masing-masing dengan contoh.
- [ ] Selama belum dijawab, papan bekerja seperti sekarang: tes antre satu kunci dan tidak ada path strict.
- [ ] Setelah jawaban tertulis di `settings.yml`, pertanyaan itu tidak muncul lagi.
- [ ] Papan yang sudah ada juga ditanya, sekali per papan, lewat baris OWNER yang sama di sesi proyeknya sendiri, sampai pemilik menjawab (jawaban Q2). Pengingat itu bisa memuat pertanyaan setelan lain (tiket 261208104301 menambahkan pertanyaan model).
- [ ] `labels` dibuang: `k2 new` tidak lagi menerima `--labels`, tiket baru tidak menulis `labels:`, viewer tidak lagi menampilkannya; tiket lama yang memuatnya tetap terbaca tanpa galat.
- [ ] README dan blueprint mencatat keputusan A4-6 dan pertanyaan isolasi tes (keputusan pemilik 8 Desember 2026).
- [ ] Ada uji otomatis untuk papan baru yang belum dijawab, yang sudah dijawab, papan lama, dan tiket lama dengan `labels`; seluruh tes lulus.

## Out of scope

Mengubah `settings.yml` papan proyek lain (dilakukan dari sesi proyek masing-masing); membuat isolasi tes itu sendiri (Docker, port per slot); membuang `worktree_teardown` atau `priority`.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Bagaimana papan baru menanyakan isolasi tes dan strict_paths? k2 init dijalankan mandor di Bash, tidak bisa bertanya langsung. (a) k2 init menandai keduanya belum dijawab; k2 next mencetak satu baris OWNER sampai settings.yml diisi, sehingga pertanyaan sampai lewat jalur pertanyaan pemilik yang sudah ada (saat papan kosong). Teks mandor tidak berubah, jadi tiket ini bisa berjalan bersamaan dengan tiket teks aturan. (b) k2 init menolak berjalan tanpa --parallel-tests dan --strict-paths, dan skill mandor menyuruh bertanya dulu: pertanyaan datang lebih awal, tetapi tiket ini menjadi tiket teks aturan dan masuk rantai yang berjalan satu per satu. Rekomendasi (a).
  → a — k2 init menandai keduanya belum dijawab; k2 next mengingatkan lewat baris OWNER sampai dijawab. (owner, 2026-12-08)
- Q2 [answered] Apakah papan yang sudah ada ikut ditanya? Ketiga belas papan pemilik memuat parallel_tests: false yang diisi k2 init tanpa pernah ditanyakan. (a) Ya, sekali: k2 next di papan lama juga mencetak baris OWNER yang sama sampai pemilik menjawab dari sesi proyek itu; pemilik meninjau setiap papan, sekali per papan. (b) Tidak: hanya papan baru; papan lama diubah pemilik sendiri bila ingat. Rekomendasi (a): fakta bahwa setelan itu tidak pernah ditinjau adalah alasan tiket ini; pertanyaannya hanya muncul di sesi proyek itu sendiri.
  → a — papan lama juga ditanya, sekali per papan, di sesi proyeknya sendiri. (owner, 2026-12-08)

## Decisions
- Lane standard: mengubah k2 init, k2 next, dan format tiket (labels) beserta viewer; bukan hanya teks
- Tidak menunggu apa pun dan tidak mengubah teks aturan bila Q1 dijawab (a): bisa berjalan bersamaan dengan tiket kode lain. Berbagi baris setelan bawaan dengan 261208104301; itu bentrok berkas biasa, diselesaikan antrean merge
- Menunggu 261208184401: keduanya menulis bagian baru docs/blueprint.md, dan tiket definisi ulang ditulis lebih dulu (keputusan pemilik)

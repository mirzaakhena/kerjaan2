---
type: task
priority: medium
lane: standard
labels: []
blocked_by: [261208184401]
related: []
touches: [core/cmd-work.mjs, core/cmd-board.mjs, viewer/snapshot.mjs, docs/blueprint.md, README.md, tests/k2.test.mjs, tests/viewer.test.mjs]
created: 2026-12-08 17:51
---

## Background

Audit (`docs/audit-kemampuan.md`, K6): tiket yang sudah lolos lalu disalip tiket lain dikirim lagi ke worker untuk membawa main masuk, lalu ke reviewer untuk memeriksa penggabungan itu. 76 pemeriksaan semacam itu, 76 lolos. Contoh: skeleto 261201204102, worker menyelesaikan bentrokan dalam 39 detik, tes penuh lulus pada keadaan tergabung, reviewer meloloskan 20 detik kemudian dengan uji yang sama ("all 28 pass after merge").

Keputusan pemilik (2026-12-08, "A4-2"): reviewer hanya dikirim ulang setelah penggabungan bila worker mengubah sesuatu di luar penyelesaian bentrokan; bila hanya bentrokan yang diselesaikan dan tes lulus pada keadaan tergabung, tiket langsung masuk main. Ini mengubah keputusan 0.10.0 di blueprint ("apa pun yang diubah pengerja saat membawa main masuk dilihat peninjau"). Pemilik: "Saya setuju -> b. Dan ini justru bagus (saya suka kalau bisa mempercepat proses, meskipun berisiko)".

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Setelah worker membawa main masuk ke tiket yang sudah lolos, reviewer hanya dikirim lagi bila worker mengubah sesuatu di luar penyelesaian bentrokan. Bila hanya bentrokan yang diselesaikan dan tes lulus pada keadaan tergabung, tiket langsung menuju antrean merge tanpa reviewer. Ini mengganti keputusan 0.10.0 di blueprint ("apa pun yang diubah pengerja saat membawa main masuk dilihat peninjau").

## Done when

- [ ] Integrasi yang hanya menyelesaikan bentrokan (jawaban Q1, per berkas: hasil worker hanya berbeda dari penggabungan otomatis git di berkas yang tadinya bentrok, dan cabang hanya bertambah commit penggabungan main) dan tesnya lulus pada keadaan tergabung: `k2 submit` mencatatnya, `k2 next` tidak mencetak DISPATCH reviewer, dan tiket menuju LAND.
- [ ] Integrasi yang mengubah hal lain (mis. perbaikan karena tes merah setelah merge, atau berkas tanpa bentrokan yang disentuh) tetap dikirim ke reviewer seperti sekarang.
- [ ] Tiket mencatat, untuk setiap integrasi, apakah reviewer dilewati dan alasannya, terbaca di `k2 show` dan `k2 history`.
- [ ] Replay tab Board di viewer mengenali langkah baru ini (tidak berakhir dengan langkah `untracked`).
- [ ] Blueprint mendapat catatan keputusan pemilik A4-2 (8 Desember 2026) yang menyebut keputusan 0.10.0 yang diganti; README menyesuaikan.
- [ ] Ada uji otomatis untuk kedua jalur, dan uji itu gagal bila pemeriksaan "hanya bentrokan" dibatalkan; seluruh tes lulus.

## Out of scope

Integrasi yang selesai tanpa bentrokan dan tanpa worker (sudah langsung masuk main); teks peran worker dan reviewer.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Kapan sebuah integrasi dianggap "hanya menyelesaikan bentrokan"? (a) Per berkas: k2 membandingkan hasil worker dengan penggabungan otomatis git; boleh berbeda hanya di berkas yang tadinya bentrok, dan cabang hanya bertambah commit penggabungan main. Murah; perubahan lain di dalam berkas yang bentrok ikut lolos tanpa reviewer. (b) Per potongan: perbedaan hanya boleh di dalam bagian yang bentrok. Lebih ketat, kode lebih banyak dan lebih rapuh. (c) Worker menyatakannya sendiri: paling murah, tergantung kejujuran agen. Rekomendasi (a): sesuai pilihan pemilik yang mendahulukan kecepatan, dan tetap diperiksa mesin.
  → a — per berkas, dibandingkan dengan penggabungan otomatis git oleh mesin. (owner, 2026-12-08)

## Decisions
- Lane standard: alur integrasi dan land; keputusan pemilik A4-2 menerima risikonya demi kecepatan, dan uji yang gagal bila deteksi dibatalkan menjaganya
- Tidak menunggu apa pun dan tidak mengubah teks aturan: bisa berjalan bersamaan dengan 261208180501, 261113205401, 261208174501, 261208104301
- Menunggu 261208184401: keduanya menulis bagian baru docs/blueprint.md, dan tiket definisi ulang ditulis lebih dulu (keputusan pemilik)

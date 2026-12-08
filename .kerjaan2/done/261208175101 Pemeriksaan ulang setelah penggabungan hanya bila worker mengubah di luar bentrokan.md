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

- [x] Integrasi yang hanya menyelesaikan bentrokan (jawaban Q1, per berkas: hasil worker hanya berbeda dari penggabungan otomatis git di berkas yang tadinya bentrok, dan cabang hanya bertambah commit penggabungan main) dan tesnya lulus pada keadaan tergabung: `k2 submit` mencatatnya, `k2 next` tidak mencetak DISPATCH reviewer, dan tiket menuju LAND.
- [x] Integrasi yang mengubah hal lain (mis. perbaikan karena tes merah setelah merge, atau berkas tanpa bentrokan yang disentuh) tetap dikirim ke reviewer seperti sekarang.
- [x] Tiket mencatat, untuk setiap integrasi, apakah reviewer dilewati dan alasannya, terbaca di `k2 show` dan `k2 history`.
- [x] Replay tab Board di viewer mengenali langkah baru ini (tidak berakhir dengan langkah `untracked`).
- [x] Blueprint mendapat catatan keputusan pemilik A4-2 (8 Desember 2026) yang menyebut keputusan 0.10.0 yang diganti; README menyesuaikan.
- [x] Ada uji otomatis untuk kedua jalur, dan uji itu gagal bila pemeriksaan "hanya bentrokan" dibatalkan; seluruh tes lulus.

## Out of scope

Integrasi yang selesai tanpa bentrokan dan tanpa worker (sudah langsung masuk main); teks peran worker dan reviewer.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Kapan sebuah integrasi dianggap "hanya menyelesaikan bentrokan"? (a) Per berkas: k2 membandingkan hasil worker dengan penggabungan otomatis git; boleh berbeda hanya di berkas yang tadinya bentrok, dan cabang hanya bertambah commit penggabungan main. Murah; perubahan lain di dalam berkas yang bentrok ikut lolos tanpa reviewer. (b) Per potongan: perbedaan hanya boleh di dalam bagian yang bentrok. Lebih ketat, kode lebih banyak dan lebih rapuh. (c) Worker menyatakannya sendiri: paling murah, tergantung kejujuran agen. Rekomendasi (a): sesuai pilihan pemilik yang mendahulukan kecepatan, dan tetap diperiksa mesin.
  → a — per berkas, dibandingkan dengan penggabungan otomatis git oleh mesin. (owner, 2026-12-08)

## Assumptions
- A1 [unseen] Tanpa test_command reviewer tetap dikirim setelah integrasi, walau hanya bentrokan yang diselesaikan
  Why: Done when mensyaratkan tes lulus pada keadaan tergabung; tanpa test_command tidak ada yang membuktikannya
  If wrong: Hapus baris pemeriksaan test_command di onlyConflictsResolved (core/cmd-work.mjs)
- A2 [unseen] Integrasi yang tidak mengubah apa pun selain commit penggabungan main (mis. tes merah karena flaky, lalu diserahkan ulang tanpa perubahan) juga langsung menuju merge tanpa reviewer
  Why: Tidak ada yang diubah worker di luar penggabungan otomatis git, jadi tidak ada yang perlu dilihat reviewer
  If wrong: Di onlyConflictsResolved, kembalikan skip false bila tidak ada berkas yang bentrok

## Decisions
- Lane standard: alur integrasi dan land; keputusan pemilik A4-2 menerima risikonya demi kecepatan, dan uji yang gagal bila deteksi dibatalkan menjaganya
- Tidak menunggu apa pun dan tidak mengubah teks aturan: bisa berjalan bersamaan dengan 261208180501, 261113205401, 261208174501, 261208104301
- Menunggu 261208184401: keduanya menulis bagian baru docs/blueprint.md, dan tiket definisi ulang ditulis lebih dulu (keputusan pemilik)
- Gabungan otomatis git dihitung ulang per berkas dengan git merge-file, bukan git merge-tree --write-tree, karena git di mesin ini 2.33 dan merge-tree baru ada di 2.38; berkas yang menurut merge-file bentrok dianggap berkas bentrok

## Handoff
k2 submit pada integrasi (tiket lolos, main dibawa masuk oleh worker) kini memanggil onlyConflictsResolved di core/cmd-work.mjs. Reviewer dilewati bila: ada test_command dan tes lulus pada keadaan tergabung; sejak commit judged cabang hanya bertambah merge yang membawa main; dan per berkas hasil HEAD sama dengan hasil gabung otomatis git (sisi yang berubah, atau git merge-file untuk berkas yang diubah kedua sisi), kecuali berkas yang bentrok. Bila dilewati, needs dikosongkan dan judged = HEAD sehingga k2 next mencetak LAND. Setiap integrasi menulis baris di Decisions dan kejadian integrated {reviewer, why}. Yang tidak boleh rusak: perubahan di luar berkas bentrok tetap ke reviewer; rename tidak dikenali, dan itu sisi aman (reviewer).

## Review
- 2026-12-08 standard, round 1, at bc12dff: passed.
  1: uji 'the merge queue' dan 'line by line' (extra=false) lulus: submit mencetak 'No reviewer: only the conflicts in ... were resolved', k2 next tanpa DISPATCH reviewer, mencetak LAND, land LANDED; judged=HEAD memenuhi cek tip===judged di land
  2: uji 'two tickets side by side' (check.js ikut diubah), 'line by line' (extra=true) dan 'a fix made after the tests failed' lulus dengan DISPATCH reviewer; dibaca: amend commit judged atau merge selain main juga ke reviewer
  3: k2 show dan k2 history diuji di 'two tickets side by side' dan 'the merge queue' (baris Decisions 'integration 1 at ...: no reviewer / a reviewer looks at it, by k2: ...' dan 'integrated ... ; no reviewer: ...'), lulus
  4: uji viewer 'a ticket brought up to date with no reviewer' lulus: langkah todo, in_progress, review, done:landed tanpa untracked; trail.js diuji di 'every line of a trail reads as words'
  5: dibaca saja: blueprint (tabel giliran merge, catatan di 0.10.0, A4-2 menyebut tiket, arti Q1, risiko, tanpa test_command tetap reviewer) dan README bagian Side by side
  6: mutasi di salinan: selalu lewati -> 4 uji gagal; tak pernah lewati -> 4 gagal; abaikan daftar 'changed' -> 2 gagal; kode asli -> 9/9 lulus. Seluruh suite lulus pada 09d576f21c menurut brief, tidak diulang
  note: menghapus cek 'commit bukan merge' tidak membuat uji gagal, karena cek per berkas sudah menangkap commit perbaikan; penjaga ganda, bukan cacat
  note: per berkas hanya blob id dibandingkan, mode berkas (chmod) diabaikan; rename dianggap perubahan (sisi aman). Repo tak punya skrip/CI lain selain perintah tes

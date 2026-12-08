---
type: feature
priority: low
lane: light
blocked_by: []
related: [261127174101, 261208104302, 261208180002]
touches: [viewer/web/app.js, viewer/web/style.css, viewer/snapshot.mjs, tests/viewer.test.mjs]
created: 2026-12-08 16:37
---

## Background

Status review di papan menampung beberapa keadaan yang di kartu hanya dibedakan lencana kecil: sedang diperiksa reviewer (termasuk diperiksa ulang setelah membawa main masuk), sudah lolos dan menunggu giliran masuk main, dan sudah lolos tetapi ditahan menunggu jawaban pemilik. Keadaan terakhir tidak terlihat oleh pemilik pada tiket nukitu 261207045603.

Pemilik (2026-12-08): "Kalau status review ada tiga keadaan, saya pikir bagus jika pada footer tiketnya juga divisualisasikan 3 state ini misal dengan lampu." Sketsa pemilik: `/Users/mirza/Desktop/Screenshot 2026-12-08 at 16.36.56.png`, sebuah kartu bersudut bulat yang kakinya dibagi tiga ruas.

Catatan pialang: urutan ruas yang wajar adalah diperiksa, menunggu pemilik, siap masuk main. Bagian dari agenda viewer (butir 4 dokumen definisi ulang); papan tetap enam status, tanpa kolom baru.

Catatan pialang (urutan, 2026-12-08): kelompok viewer (261127174101, 261208151201, 261208163701); bentuk viewer menunggu keputusan pemilik di agenda butir 4 dokumen definisi ulang (audit K10, K11).

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

(Ditulis planner dari Background, untuk disetujui pemilik.)

Di Board, setiap kartu di kolom review punya kaki yang dibagi tiga ruas seperti sketsa pemilik, masing-masing satu lampu, urut dari kiri: diperiksa, menunggu pemilik, siap masuk main. Tepat satu lampu menyala, menurut keadaan tiket saat itu, sehingga tiket yang sudah lolos tetapi ditahan menunggu pemilik terlihat sekilas. Papan tetap enam status, tanpa kolom baru.

## Done when

- [x] Setiap kartu di kolom review pada Board punya kaki tiga ruas, masing-masing berlabel pendek, urut: diperiksa, menunggu pemilik, siap masuk main; tepat satu ruas menyala.
- [x] Lampu "diperiksa" menyala selama tiket belum lolos (menunggu atau sedang diperiksa reviewer, termasuk pemeriksaan ulang setelah main dibawa masuk) dan selama tiket yang sudah lolos sedang dibawa mutakhir dengan main.
- [x] Lampu "menunggu pemilik" menyala untuk tiket yang ditahan menunggu jawaban pemilik atau dihentikan dan menunggu pemilik, seperti tiket nukitu 261207045603.
- [x] Lampu "siap masuk main" menyala untuk tiket lolos yang ada di antrean merge dan tidak sedang dibawa mutakhir dengan main, dan nomor antreannya tetap terbaca di kartu.
- [x] Lampu berpindah sendiri saat keadaan tiket berubah, tanpa memuat ulang halaman.
- [x] Kartu di kolom lain tidak berubah.
- [x] Tes viewer membuktikan lampu yang menyala untuk tiap keadaan di atas, dan seluruh tes lulus.

## Out of scope

Kolom atau status baru; lampu di laci tiket, di Control room, atau di galangan.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane light: hanya tampilan kartu di viewer, yang hanya membaca papan; mudah dibatalkan
- Keadaan lampu dihitung dari data yang sudah dikirim snapshot (state.passed, held, stopped, needs, mergeQueue); tidak ada data papan baru. Tiket review yang sedang dikerjakan agen tetap menampilkan baris agen yang ada sekarang di atas kaki lampu
- Replay Board tidak menampilkan lampu: kartu replay hanya menyatakan langkah jejak terakhirnya, seperti sekarang
- Bentuk mengikuti sketsa pemilik (/Users/mirza/Desktop/Screenshot 2026-12-08 at 16.36.56.png): kaki kartu bersudut bulat dibagi tiga ruas. Label pendek berbahasa Inggris seperti teks viewer lain (mis. in review, waits for you, ready to land). Reviewer membandingkan tangkapan layar headless dengan sketsa itu
- Boleh berjalan bersama 261209043702: tiket ini hanya menyentuh viewer/ dan tests/viewer.test.mjs, tiket itu skills/kerjaan2/SKILL.md dan tests/k2.test.mjs
- Sebelum 261208151201: keduanya mengubah kartu Board di viewer/web/app.js, style.css dan tests/viewer.test.mjs, jadi berurutan; tiket ini lebih kecil dan tidak menunggu keputusan pemilik
- 2026-12-09 may run beside 261209043702 (together in queue.yml): tiket itu hanya mengubah skills/kerjaan2/SKILL.md dan tests/k2.test.mjs, tiket ini hanya viewer/ dan tests/viewer.test.mjs

## Handoff
Snapshot viewer memberi tiap tiket review field lamp (checked, owner, ready) dari state.held/stopped/passed/needs dan mergeQueue. app.js menggambar kaki tiga ruas (fungsi lamps) di kartu Board non-replay; style.css untuk rupanya. Baris state lama (merge queue no. N, held for you) tetap. Jangan ubah urutan: held/stopped menang atas ready; needs menandai checked. Replay dan kolom lain tanpa lampu.

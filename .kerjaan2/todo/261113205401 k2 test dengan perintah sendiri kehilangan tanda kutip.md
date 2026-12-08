---
type: bug
priority: medium
lane: standard
labels: []
blocked_by: []
related: [261202135501]
touches: [core/cmd-work.mjs, tests/k2.test.mjs]
created: 2026-11-13 20:54
---

## Background
Worker dan reviewer boleh menjalankan sebagian uji saja dengan menuliskan perintahnya sendiri setelah
`--`, misalnya `k2 test <id> -- bash -c 'cd sub && npx playwright test x.spec.js'`. Papan menyusun
ulang perintah itu dari potongan-potongan kata yang diterimanya, tetapi tanda kutip yang ditulis
pemanggil tidak ikut tersusun kembali. Akibatnya perintah yang dijalankan berbeda dari yang ditulis.

Ditemukan pada 2026-11-13 oleh worker tiket 261113194301 di repo pencatat-keuangan. Ia mendapati
`cd` di dalam `bash -c '...'` tidak berlaku, lalu mengakalinya dengan menaruh perintah di berkas skrip.

Catatan pialang (urutan, 2026-12-08): menyentuh perintah yang sama dengan 261202135501 (`k2 test`); kerjakan sebelum tiket itu, atau gabungkan.

## How to reproduce
1. Di repo yang punya papan kerjaan2, mulai sebuah tiket sampai worktree-nya ada, lalu buat folder `sub` di worktree itu
2. Jalankan `k2 test <id> -- sh -c 'cd sub && pwd'`
3. Lihat keluarannya

Yang tercetak adalah folder worktree, bukan `sub`. Perintah yang benar-benar dijalankan adalah
`sh -c cd sub && pwd`: `cd` berjalan di shell dalam yang langsung selesai, lalu `pwd` berjalan di
folder worktree. Baris penutupnya juga menampilkan perintah tanpa tanda kutip.

## Request
Perintah setelah `--` dijalankan persis seperti yang ditulis pemanggil, termasuk tanda kutip dan
spasi di dalam satu argumen, sehingga sebagian uji bisa dijalankan di sub-folder tanpa berkas skrip
tambahan.

## Done when
- [ ] Langkah reproduksi di atas mencetak folder `sub`, bukan folder worktree
- [ ] Dengan dua argumen atau lebih setelah `--`, setiap argumen dikutip satu per satu: argumen yang berisi spasi atau karakter khusus shell (`&&`, `|`, `$`, `;`, `'`) sampai ke perintah tanpa berubah dan tanpa dijalankan dua kali. Dengan tepat satu argumen (mis. `k2 test <id> -- "npm test -- --grep x"`), argumen itu tetap dijalankan sebagai baris shell apa adanya, seperti sekarang (jawaban Q1)
- [ ] Perintah satu kata atau beberapa kata tanpa tanda kutip (mis. `k2 test <id> -- npm test`) tetap berjalan seperti sebelumnya
- [ ] Baris penutup `k2 test` menampilkan perintah yang dijalankan dengan tanda kutipnya, sehingga bisa disalin dan dijalankan ulang apa adanya
- [ ] Ada uji otomatis untuk ketiga kasus di atas, dan uji itu gagal bila perbaikannya dibatalkan
- [ ] Bila petunjuk worker atau reviewer menyebut cara menjalankan sebagian uji, contohnya tetap benar

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Bagaimana perintah setelah -- dibaca bila hanya satu argumen berisi spasi? Contoh lama yang dipakai agen: k2 test <id> -- "npm test -- --grep x" (satu argumen, dijalankan sebagai baris shell). Contoh yang rusak sekarang: k2 test <id> -- sh -c 'cd sub && pwd' (tiga argumen). (a) Satu argumen tetap dijalankan sebagai baris shell apa adanya; dua argumen atau lebih dikutip satu per satu sehingga sampai persis seperti ditulis. Kedua cara pakai jalan. (b) Selalu dikutip per argumen: contoh lama yang satu argumen berhenti bekerja (dicari sebagai nama program). Rekomendasi (a): memperbaiki yang rusak tanpa merusak yang sudah dipakai.
  → a — kedua cara tulis jalan: satu argumen dijalankan apa adanya, beberapa argumen dikutip satu per satu. (owner, 2026-12-08)

## Assumptions
- A1 [unseen] Teks peran worker dan reviewer tidak berubah: tidak ada contoh perintah setelah -- yang memakai tanda kutip di sana; butir Done when terakhir terpenuhi dengan memeriksa contoh yang dicetak k2 brief
  Why: roles/*.md tidak memuat contoh seperti itu; contoh --dir dicetak kode di cmd-work.mjs
  If wrong: Bila worker menemukan contoh yang salah di teks aturan, tiket menunggu rantai tiket teks aturan

## Decisions
- Lane standard: cara k2 test menyusun perintah yang dijalankan shell; bisa dipulihkan, tanpa data
- Tidak menunggu apa pun dan tidak mengubah teks aturan: bisa berjalan bersamaan dengan 261208180501. Menyentuh fungsi yang sama dengan 261202135501 (k2 test), tetapi tidak membutuhkan hasilnya; karena 261202135501 menunggu 261208180501, tiket ini kemungkinan masuk main lebih dulu, sesuai catatan pialang

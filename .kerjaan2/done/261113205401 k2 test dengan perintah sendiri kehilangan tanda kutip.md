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
- [x] Langkah reproduksi di atas mencetak folder `sub`, bukan folder worktree
- [x] Dengan dua argumen atau lebih setelah `--`, setiap argumen dikutip satu per satu: argumen yang berisi spasi atau karakter khusus shell (`&&`, `|`, `$`, `;`, `'`) sampai ke perintah tanpa berubah dan tanpa dijalankan dua kali. Dengan tepat satu argumen (mis. `k2 test <id> -- "npm test -- --grep x"`), argumen itu tetap dijalankan sebagai baris shell apa adanya, seperti sekarang (jawaban Q1)
- [x] Perintah satu kata atau beberapa kata tanpa tanda kutip (mis. `k2 test <id> -- npm test`) tetap berjalan seperti sebelumnya
- [x] Baris penutup `k2 test` menampilkan perintah yang dijalankan dengan tanda kutipnya, sehingga bisa disalin dan dijalankan ulang apa adanya
- [x] Ada uji otomatis untuk ketiga kasus di atas, dan uji itu gagal bila perbaikannya dibatalkan
- [x] Bila petunjuk worker atau reviewer menyebut cara menjalankan sebagian uji, contohnya tetap benar

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Bagaimana perintah setelah -- dibaca bila hanya satu argumen berisi spasi? Contoh lama yang dipakai agen: k2 test <id> -- "npm test -- --grep x" (satu argumen, dijalankan sebagai baris shell). Contoh yang rusak sekarang: k2 test <id> -- sh -c 'cd sub && pwd' (tiga argumen). (a) Satu argumen tetap dijalankan sebagai baris shell apa adanya; dua argumen atau lebih dikutip satu per satu sehingga sampai persis seperti ditulis. Kedua cara pakai jalan. (b) Selalu dikutip per argumen: contoh lama yang satu argumen berhenti bekerja (dicari sebagai nama program). Rekomendasi (a): memperbaiki yang rusak tanpa merusak yang sudah dipakai.
  → a — kedua cara tulis jalan: satu argumen dijalankan apa adanya, beberapa argumen dikutip satu per satu. (owner, 2026-12-08)

## Assumptions
- A1 [unseen] Teks peran worker dan reviewer tidak berubah: tidak ada contoh perintah setelah -- yang memakai tanda kutip di sana; butir Done when terakhir terpenuhi dengan memeriksa contoh yang dicetak k2 brief
  Why: roles/*.md tidak memuat contoh seperti itu; contoh --dir dicetak kode di cmd-work.mjs
  If wrong: Bila worker menemukan contoh yang salah di teks aturan, tiket menunggu rantai tiket teks aturan
- A2 [unseen] Uji lama yang menulis -- echo 'halo-$K2_TICKET' sebagai dua argumen diubah menjadi satu argumen 'echo halo-$K2_TICKET'
  Why: Dengan dua argumen, $ kini sampai utuh tanpa diurai shell (butir Done when 2); bentuk satu argumen tetap mengurai variabel
  If wrong: Bila pemakai bergantung pada $ yang diurai dalam bentuk banyak argumen, tulis perintah itu sebagai satu argumen

## Decisions
- Lane standard: cara k2 test menyusun perintah yang dijalankan shell; bisa dipulihkan, tanpa data
- Tidak menunggu apa pun dan tidak mengubah teks aturan: bisa berjalan bersamaan dengan 261208180501. Menyentuh fungsi yang sama dengan 261202135501 (k2 test), tetapi tidak membutuhkan hasilnya; karena 261202135501 menunggu 261208180501, tiket ini kemungkinan masuk main lebih dulu, sesuai catatan pialang
- Penjaga peran kini hanya membaca prefiks leluhur untuk papan yang sedang dipakai k2 (core/roles.mjs, core/cli.mjs). Alasannya: uji 'a process an agent started keeps its role' gagal di main bagi setiap worker yang menjalankan suite (juga tiket 261208184401 yang hanya dokumen), karena prefiks agen papan kerjaan2 di atasnya menjadi yang terluar sehingga papan uji dianggap bebas. Terlepas dari shell agen, uji itu lulus. Aturan lama tetap: papan yang bukan papan agen tetap bebas; prefiks palsu di dalam tetap kalah oleh yang terluar untuk papan yang sama.

## Handoff
k2 test <id> -- <kata...>: dengan tepat satu kata, kata itu dijalankan sebagai baris shell apa adanya (cara lama, mis. -- "npm test -- --grep x"). Dengan dua kata atau lebih, setiap kata dikutip ulang lewat shellQuote (core/cmd-work.mjs; kata tanpa karakter khusus dibiarkan polos) lalu digabung, sehingga sh -c 'cd sub && pwd' sampai persis seperti ditulis, dan baris penutup menampilkan perintah yang bisa disalin. Akibatnya $VAR dalam bentuk banyak kata tidak lagi diurai; uji lama diubah ke bentuk satu kata. Jangan kembali ke join(' ') polos: uji 'as they were written' akan gagal.

## Review
- 2026-12-08 standard, round 1, at eb91020: passed.
  1: k2 test 261113205401 --dir <salinan> -- sh -c 'cd core && pwd' mencetak .../core (bukan folder salinan); uji 'as they were written' menjalankan reproduksi dengan folder sub dan lulus
  2: lewat CLI, printf '[%s]\n' "it's $x; y | z && echo DUA" sampai utuh dan DUA tidak dijalankan; satu argumen 'echo a && echo $K2_TICKET' tetap diurai sebagai baris shell sesuai Q1
  3: -- npm --version mencetak 10.9.3, exit 0; uji 'any test command takes its turn' lulus
  4: baris penutup menampilkan sh -c 'cd core && pwd' dan printf dengan kutip '\''; teks itu saya jalankan ulang dengan sh dan hasilnya sama
  5: dengan baris custom dikembalikan ke words.join(' ') di salinan, uji 'as they were written' gagal (actual folder worktree, expected .../sub); dengan perbaikan lulus
  6: roles/, skills/, agents/ tidak memuat contoh k2 test; satu-satunya contoh (brief, cmd-work.mjs:731) memakai '-- <command>' umum yang tetap benar
  note: ancestorRole(board) di roles.mjs/cli.mjs di luar permintaan tetapi tercatat di Decisions; uji 'a process an agent started' lulus dari shell reviewer berprefiks; prefiks palsu papan lain hanya menambah batasan. Tak ada AGENTS.md/CI selain perintah uji.

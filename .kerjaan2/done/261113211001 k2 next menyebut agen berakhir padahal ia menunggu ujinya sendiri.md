---
type: bug
priority: medium
lane: standard
labels: []
blocked_by: [261202135501, 261208104302]
related: [261202135501, 261208091101]
touches: [core/cmd-board.mjs, core/cmd-hook.mjs, core/cmd-work.mjs, skills/kerjaan2/SKILL.md, tests/k2.test.mjs]
created: 2026-11-13 21:10
---

## Background

Saat worker menyerahkan tiketnya, uji berjalan beberapa menit. Bila uji itu
harus menunggu giliran, penyerahan berpindah ke latar belakang dan agen
berhenti sebentar sambil menunggunya; Claude Code lalu memberi tahu mandor
bahwa agen itu "menunggu pekerjaan latarnya sendiri" dan akan melapor
sesudahnya. Papan mencatat perhentian sementara itu sebagai agen yang sudah
berakhir, sehingga `k2 next` menyuruh mandor membangunkannya dengan alasan
"it ended without handing over". Agen itu sebenarnya masih hidup; bila
dibangunkan, ia bisa menjalankan penyerahan dua kali.

Ditemukan pada 2026-11-13 di papan repo ini sendiri: worker tiket 261113190707
berhenti menunggu ujinya, `k2 next` mencetak `RESUME`, mandor tidak
membangunkannya, dan beberapa menit kemudian worker itu melapor `SUBMITTED`
sendiri. Worker 261113190701 dan 261113190702 berhenti dengan cara yang sama.

Catatan pialang (urutan, 2026-12-08): bergantung pada 261202135501 (cara standar menjalankan tes); tiket ini memakai cara standar itu untuk tahu bahwa agen masih menunggu tesnya.

## How to reproduce

1. Di papan dengan uji yang berjalan beberapa menit, mulai dua tiket dan kirim worker untuk keduanya
2. Biarkan keduanya menyerahkan tiket pada waktu yang berdekatan, sehingga yang kedua menunggu giliran uji dan agennya berhenti sementara
3. Jalankan `k2 next` selagi worker kedua masih menunggu

`k2 next` mencetak `RESUME ... it ended without handing over` untuk worker
yang masih menunggu ujinya sendiri.

## Request

Papan membedakan agen yang berhenti sementara karena menunggu pekerjaannya
sendiri (uji atau penyerahan yang masih berjalan) dari agen yang benar-benar
berakhir tanpa serah-terima, sehingga mandor tidak disuruh membangunkan agen
yang masih bekerja.

## Done when

- [x] Selagi penyerahan atau uji sebuah tiket masih berjalan, `k2 next` mengatakan `WAIT` untuk worker tiket itu, bukan `RESUME`, walaupun agennya tercatat berhenti.
- [x] Agen yang berhenti tanpa menyerahkan dan tanpa ada uji atau penyerahan yang berjalan tetap dilaporkan sebagai berakhir tanpa serah-terima, seperti sekarang.
- [x] Bila penyerahan yang ditunggu itu gagal atau prosesnya mati, `k2 next` kembali menyuruh mandor bertindak; tiket tidak menunggu selamanya.
- [x] Hal yang sama berlaku untuk reviewer yang menunggu ujinya sendiri.
- [x] Ada uji otomatis untuk keempat hal di atas, dan uji itu gagal bila perbaikannya dibatalkan.
- [x] Teks yang dibaca mandor tentang arti `WAIT` dan agen yang berakhir tetap cocok dengan perilaku baru, dalam anggaran katanya.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane standard: logika k2 next dan hook berhenti
- Menunggu 261202135501 (memakai cara standar menjalankan tes untuk tahu agen masih menunggu) dan 261208104302 (rantai tiket teks aturan: tiket ini mengubah teks mandor soal WAIT, jadi tidak berjalan bersamaan dengan tiket teks aturan lain)
- Penanda run ditulis di awal submit/test, bukan memakai <id>.pid yang sudah ada, karena berkas .pid baru ditulis setelah giliran uji didapat, padahal kasus nyata justru agen yang menunggu giliran.
- Hook berhenti tidak memblok worker yang run-nya masih hidup dan langsung mencatatnya berakhir: pesan blok menyuruh submit lagi, yang bisa menjalankan penyerahan dua kali; status berakhir membuat k2 next kembali ke RESUME bila run itu gagal atau mati.

## Handoff
k2 submit dan k2 test kini meninggalkan berkas .state/progress/<id>.run.<pid>.json (proses, peran, agen) selama berjalan; B.ownRun membacanya dan hanya menghitung proses yang masih hidup. k2 next: agen yang tercatat berakhir pada langkah yang sama tetapi run miliknya masih hidup mendapat WAIT 'is waiting for its own k2 submit/test', bukan RESUME. Hook berhenti worker: bila run miliknya hidup, tidak memblok (agar tidak menyuruh submit dua kali) dan mencatat ended, sehingga setelah run gagal atau mati k2 next kembali ke RESUME. Run tanpa peran (role_guard mati) dihitung milik siapa saja. Jangan pindahkan markRun ke dalam kunci uji: penantian giliran harus ikut terhitung.

## Review
- 2026-12-08 standard, round 1, at 7c373ea: passed.
  1: uji 'a worker that stops to wait for its own submit...' dijalankan per nama di salinan: lulus; dua submit menunggu giliran, agen berhenti, k2 next mencetak WAIT ... is waiting for its own k2 submit untuk wb dan wc
  2: uji yang sama: tiket d tanpa run berjalan tetap diblok hook lalu RESUME ... it ended without handing over; run tiket lain tidak membuatnya WAIT
  3: uji yang sama: submit c di-SIGKILL -> RESUME wc; submit b gagal karena uji merah, tiket tetap in_progress -> RESUME wb
  4: uji 'a reviewer released while its own test runs...' lulus: WAIT rv-1 is waiting for its own k2 test, lalu RESUME setelah prosesnya mati
  5: di salinan, core/cmd-board.mjs dikembalikan ke main: kedua uji gagal; cmd-hook.mjs saja: uji worker gagal; keduanya dikembalikan: kedua uji gagal
  6: SKILL.md baris 54-57 cocok dengan pesan WAIT baru; uji anggaran kata ('every reader stays under its word budget...') dijalankan per nama: lulus
  note: reviewer hanya tercatat berakhir lewat k2 release (tak ada hook berhenti untuk reviewer), jadi butir 4 hanya terjadi setelah mandor melepasnya; WAIT run-sendiri tidak punya batas STUCK dan bergantung pada batas macet uji; berkas run basi yang PID-nya dipakai ulang proses lain akan terbaca hidup (jarang)
  note: pemeriksaan lain selain node --test: repo tidak menyediakan skrip/CI lain; tidak ada AGENTS.md

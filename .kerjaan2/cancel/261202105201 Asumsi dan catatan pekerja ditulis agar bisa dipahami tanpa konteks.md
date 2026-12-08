---
type: task
priority: medium
lane: standard
labels: []
blocked_by: [261208180501]
related: [261202104501, 261208135601]
touches: []
created: 2026-12-02 10:52
---

## Background

Pemilik (2026-12-02, sesi di proyek skeleto) berkata ia malas membaca asumsi di kotak masuk karena bahasanya menganggap ia mengingat konteks. Ia sering tidak memahami sebuah asumsi karena keputusan "tadi malam atau kemarin" sudah ia lupa, sedangkan isi asumsi hanya masuk akal bagi pekerja yang baru membaca tiketnya. Contoh asumsi nyata dari papan skeleto: "A1 Machine-checkable rows stay Reviewer with a pointer to the explorer check tickets, not Mesin, because the checks do not exist yet; sibling 261201211207 raises them" dan "A3 Edited DEV-14 and SKILL.md peta/tes-celah wording minimally, though DEV-14 is nominally 211206's". Keduanya penuh nomor tiket dan kode aturan, tidak berkata apa yang sebenarnya diasumsikan, dan tidak berkata apa yang harus dilakukan pemilik. Hasilnya pemilik menunda membaca semuanya (14 asumsi menumpuk di satu proyek). Tiket 261202104501 mengatur cara pialang menjelaskan; tiket ini mengatur apa yang ditulis pekerja dan perencana ke kotak masuk (`k2 assume`, `k2 ask`, `k2 followup`, `k2 manual`).

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Catatan pialang (2026-12-08): kemungkinan tumpang tindih dengan 261208135601 (asumsi teknis hanya untuk reviewer, asumsi bisnis disampaikan ringkas); nilai saat menuju todo apakah digabung atau dibatalkan.

## Request

Tetapkan di skill, peran pekerja, dan peran perencana bahwa setiap asumsi, pertanyaan, tindak lanjut, dan pemeriksaan manual yang ditulis untuk pemilik harus bisa dipahami tanpa membaca tiketnya dan tanpa mengingat keputusan sebelumnya: menyebut situasinya dalam kata biasa, apa yang diasumsikan atau ditanyakan, kenapa itu perlu, apa akibatnya bila salah, dan apa yang diminta dari pemilik (menerima, membantah, atau tidak perlu apa-apa). Nomor tiket dan kode aturan boleh ada sebagai rujukan kedua, bukan isi.

## Done when

- [ ] Peran pekerja dan perencana (dan skill) mewajibkan setiap isi `k2 assume`, `k2 ask`, `k2 followup`, dan `k2 manual` ditulis mandiri: situasi, isi, alasan, akibat bila salah, dan apa yang diminta dari pemilik; nomor tiket hanya sebagai rujukan.
- [ ] Peran itu memuat dua contoh asumsi nyata di atas sebagai contoh buruk beserta bentuk perbaikannya.
- [ ] Tampilan kotak masuk (`k2 inbox`) menampilkan untuk tiap asumsi apa yang diminta dari pemilik, atau papan menolak asumsi yang tidak memuatnya bila itu bisa diperiksa secara mekanis dengan murah; bila tidak, alasannya tertulis di tiket.
- [ ] Tidak ada bagian skill atau peran yang bertentangan dengan tiket 261202100301 dan 261202104501; seluruh tes lulus.
- [ ] (owner) Di sebuah proyek baru, asumsi yang muncul di kotak masuk bisa Anda pahami tanpa membuka tiketnya.

## Out of scope

Cara pialang berbicara langsung kepada pemilik (tiket 261202104501); mengubah isi asumsi yang sudah ada di papan proyek lain.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Tiket ini lahir 2 Desember dari keluhan asumsi penuh nomor tiket. Sejak 8 Desember: asumsi teknis tidak sampai ke Anda dan asumsi bisnis disampaikan pialang dalam kata sehari-hari (261208135601); pertanyaan hanya keputusan bisnis (261208132801); peran worker sudah mewajibkan pertanyaan dipahami tanpa tiket dan pemeriksaan tangan berlangkah dari awal. A: batalkan, 'digantikan 261208135601 dan 261208132801'; dua contoh buruk dari skeleto tak masuk teks aturan. B: tetap di backlog, dinilai ulang setelah keduanya masuk main. C: gabung ke 261208135601; tiket itu melewati 8 butir. Rekomendasi A: keluhan asalnya hilang bersama keputusan asumsi.
  → A — batalkan, digantikan 261208135601 dan 261208132801. (owner, 2026-12-08)

## Decisions
- 2026-12-08 moved to cancel: Digantikan 261208135601 dan 261208132801 (jawaban pemilik Q1, 2026-12-08)

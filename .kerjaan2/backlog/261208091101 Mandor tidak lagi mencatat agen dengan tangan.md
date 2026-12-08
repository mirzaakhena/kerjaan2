---
type: task
priority: medium
lane: light
labels: []
blocked_by: [261208180501]
related: []
touches: []
created: 2026-12-08 09:11
---

## Background

Setiap kali mandor mengirim agen, ada dua catatan yang sama. Pertama, hook plugin otomatis mencatat di papan agen mana yang mengerjakan tiket. Kedua, skill mandor dan keluaran `k2 next` menyuruh mandor menjalankan sendiri `k2 agent <tiket> <peran> <id agen>`, dengan keterangan "a hook records it too; doing it twice is harmless". Laporan audit (`docs/audit-kemampuan.md`, keputusan K9) menghitung 1.210 panggilan tangan seperti itu di 13 papan, dan tidak satu pun yang menambah isi papan. Yang terbuang adalah satu langkah mandor per kiriman, ditambah kata di skill.

Pemilik (2026-12-08), saat mengaudit kemampuan "pekerjaan dibagi ke banyak subagent", menyetujui kemampuan itu dipertahankan dengan pemborosan ini dipangkas: "Ya. Saya setuju. Buatkan tiket dulu saja."

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

## Request

Mandor tidak lagi disuruh mencatat agen dengan tangan setelah mengirim atau membangunkannya. Perintahnya tetap ada untuk lingkungan tanpa hook. Bila hook gagal mencatat, papan tetap menyuruh mandor bertindak, sehingga tiket tidak terlantar.

## Done when

- [ ] Skill mandor tidak lagi menyuruh `k2 agent` setelah mengirim atau membangunkan agen, dan `k2 next` tidak lagi mencetak baris "then record it".
- [ ] Bila sebuah agen dikirim tetapi hook tidak mencatatnya, `k2 next` tetap menyuruh mandor bertindak (mengirim atau mencatat), sehingga tiket tidak menunggu selamanya.
- [ ] Perintah `k2 agent` tetap ada untuk lingkungan tanpa hook, dan bantuannya menyebut itu.
- [ ] Ada tes otomatis untuk kedua jalur (hook mencatat, hook tidak mencatat); seluruh tes lulus.
- [ ] Kata yang dihemat di skill disebut di tiket.

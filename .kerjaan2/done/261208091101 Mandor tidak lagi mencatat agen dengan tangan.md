---
type: task
priority: medium
lane: standard
labels: []
blocked_by: [261208180501, 261208134601]
related: []
touches: [skills/kerjaan2/SKILL.md, core/cmd-board.mjs, core/cmd-work.mjs, tests/k2.test.mjs]
created: 2026-12-08 09:11
---

## Background

Setiap kali mandor mengirim agen, ada dua catatan yang sama. Pertama, hook plugin otomatis mencatat di papan agen mana yang mengerjakan tiket. Kedua, skill mandor dan keluaran `k2 next` menyuruh mandor menjalankan sendiri `k2 agent <tiket> <peran> <id agen>`, dengan keterangan "a hook records it too; doing it twice is harmless". Laporan audit (`docs/audit-kemampuan.md`, keputusan K9) menghitung 1.210 panggilan tangan seperti itu di 13 papan, dan tidak satu pun yang menambah isi papan. Yang terbuang adalah satu langkah mandor per kiriman, ditambah kata di skill.

Pemilik (2026-12-08), saat mengaudit kemampuan "pekerjaan dibagi ke banyak subagent", menyetujui kemampuan itu dipertahankan dengan pemborosan ini dipangkas: "Ya. Saya setuju. Buatkan tiket dulu saja."

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

## Request

Mandor tidak lagi disuruh mencatat agen dengan tangan setelah mengirim atau membangunkannya. Perintahnya tetap ada untuk lingkungan tanpa hook. Bila hook gagal mencatat, papan tetap menyuruh mandor bertindak, sehingga tiket tidak terlantar.

## Done when

- [x] Skill mandor tidak lagi menyuruh `k2 agent` setelah mengirim atau membangunkan agen, dan `k2 next` tidak lagi mencetak baris "then record it".
- [x] Bila sebuah agen dikirim tetapi hook tidak mencatatnya, `k2 next` tetap menyuruh mandor bertindak, sehingga tiket tidak menunggu selamanya: papan mengingat bahwa DISPATCH untuk langkah itu sudah dicetak, dan bila DISPATCH yang sama dicetak lagi tanpa agen tercatat, barisnya ditambah satu kalimat yang menyuruh mencatat agen yang sudah dikirim dengan `k2 agent ...`, bukan mengirim agen kedua (jawaban Q1).
- [x] Perintah `k2 agent` tetap ada untuk lingkungan tanpa hook, dan bantuannya menyebut itu.
- [x] Ada tes otomatis untuk kedua jalur (hook mencatat, hook tidak mencatat); seluruh tes lulus.
- [x] Kata yang dihemat di skill disebut di tiket.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Bila mandor tidak lagi mencatat agen dengan tangan, bagaimana k2 next tahu agen sudah dikirim saat hook gagal? Bila k2 next hanya mencetak DISPATCH lagi, mandor bisa mengirim agen kedua untuk tiket yang sama. (a) k2 next mengingat bahwa ia sudah mencetak DISPATCH untuk langkah itu; bila DISPATCH yang sama dicetak lagi tanpa agen tercatat, barisnya ditambah satu kalimat: "sudah mengirim agen? catat dengan k2 agent ..., jangan kirim lagi". (b) Tetap mencetak DISPATCH tanpa tambahan: paling sederhana, dengan risiko agen ganda bila hook gagal (audit: dari 1.210 pencatatan tangan tidak satu pun menambah isi papan, jadi hook selalu sudah mencatat). Rekomendasi (a).
  → a — k2 next memberi peringatan 'sudah mengirim agen? catat, jangan kirim lagi' bila DISPATCH yang sama dicetak ulang tanpa agen tercatat. (owner, 2026-12-08)

## Decisions
- Lane standard: selain teks mandor, mengubah keluaran k2 next dan menambah keadaan baru di papan; salah langkah bisa membuat agen dikirim dua kali
- Menunggu 261208180501 (ruang kata) dan 261208134601 (rantai tiket teks aturan, tidak berjalan bersamaan)
- Tanda 'sudah dicetak' hanya ditulis oleh k2 next, bukan oleh nextActions: hook sesi dan viewer ikut membaca nextActions, dan viewer tidak boleh menulis; cetakan yang tidak dilihat mandor juga tidak boleh memicu peringatan.

## Handoff
Skill mandor tidak lagi menyuruh k2 agent setelah DISPATCH/RESUME, dan k2 next tidak mencetak 'then record it'; hook agent-sent tetap satu-satunya pencatat. Hemat 17 kata di skill mandor (2.338 menjadi 2.321). Supaya hook yang gagal tidak membuat agen ganda, k2 next (hanya perintah itu, bukan hook sesi atau viewer) menyimpan langkah yang sudah dicetak di state tiket ('offered' per peran); bind() menghapusnya saat agen dicatat. Bila baris yang sama dicetak lagi tanpa agen tercatat, ditambah kalimat 'Already dispatched/resumed one? Record it: k2 agent ...'. Jangan rusak: bind harus tetap menghapus 'offered' untuk perannya, dan nextActions tanpa argumen kedua tetap tidak menulis apa pun.

## Review
- 2026-12-08 standard, round 1, at b7916cf: passed.
  1: diff SKILL.md: baris DISPATCH/RESUME tak lagi menyebut k2 agent; tes 'k2 next: an agent the hook records ...' (dijalankan, ok) memeriksa cetakan pertama tanpa 'record it'/'k2 agent'; 'then record it' terhapus dari dispatchLines.
  2: tes yang sama (ok): DISPATCH dan RESUME kedua tanpa agen tercatat menambah 'Already dispatched/resumed one? Record it: k2 agent ..., and do not send another'; bind menghapus 'offered'; langkah reviewer baru tanpa tanda; hook sesi (nextActions tanpa offers) tak menulis tanda.
  3: k2 help (dijalankan di salinan) mencetak 'agent <id> worker|reviewer <agentId> (by hand only without the hook)'; tes memeriksa pesan pemakaian 'only where no hook runs' dan k2 agent id worker w1 berhasil. k2 agent sendiri tak bisa saya jalankan (dilarang untuk reviewer), dibuktikan lewat tes.
  4: tes baru menguji kedua jalur (Agent dan SendMessage tercatat hook; DISPATCH/RESUME terlewat); dijalankan bersama tes hook dan tes anggaran kata: 6 ok, 0 gagal. Seluruh suite lulus di b47638d652 menurut brief.
  5: handoff menyebut hemat 17 kata; wc -w SKILL.md main 2115 vs cabang 2098 = 17, cocok.
  note: pada RESUME kalimat 'no agent is recorded for it' kurang tepat: agen lama (w1) memang tercatat untuk langkah itu, hanya sudah berakhir; maksudnya tetap jelas.
  note: next() membaca state lalu menulis 'offered' di luar kunci board; bila hook bind tepat di sela itu, tanda lama bisa ditulis kembali. Jendelanya sangat kecil dan mandor mengirim agen sesudah next selesai.
  note: AGENTS.md tidak ada; tak ada skrip/CI lain di repo selain perintah tes.

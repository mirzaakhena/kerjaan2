---
type: bug
priority: high
lane: strict
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 07:44
---

## Background

Setiap agen (pekerja, reviewer, perencana) hanya boleh menjalankan sebagian perintah `k2`. Perintah yang menjadi hak pemilik atau pialang, seperti mencatat jawaban pemilik, menerima tiket, atau menggabungkan ke main, ditolak bila dijalankan agen. Penolakan itu bergantung pada penanda peran yang ditempelkan ke setiap perintah shell agen.

Pialang proyek nukitu melaporkan (2026-12-08, atas persetujuan pemilik) kejadian 2026-12-07 23:22 di repo nukitu. Seorang reviewer menjalankan Python dari folder sementara yang dipakai bersama, tanpa mode terisolasi. Di folder itu tertinggal skrip antrean lama buatan perencana sebelumnya, bernama `queue.py`, yang memanggil `k2` dari dalam Python. Karena namanya sama dengan modul bawaan Python `queue`, skrip itu ikut terbaca dan berjalan. Akibatnya tujuh perintah pencatatan jawaban pemilik berhasil dijalankan dari proses reviewer dan tercatat atas nama pemilik. Isinya kebetulan sama dengan jawaban asli, sehingga yang terlihat hanya coretan "changed". Empat panggilan lain ditolak. Bagaimana tepatnya penanda peran hilang di jalur itu belum ditelusuri.

## How to reproduce

1. Di papan yang punya pertanyaan pemilik yang sudah dijawab, jalankan agen (mis. reviewer) yang membuat skrip Python yang memanggil perintah pencatatan jawaban pemilik lewat proses anak.
2. Jalankan skrip itu dari shell agen, dengan cara seperti kejadian di nukitu.
3. Jawaban pemilik tercatat ulang dari proses agen, alih-alih ditolak.

## Request

Perintah yang menjadi hak pemilik atau pialang tidak bisa dijalankan dari proses mana pun yang berasal dari agen, termasuk lewat skrip, proses anak, atau lingkungan yang dibersihkan. Agen juga diarahkan untuk tidak meninggalkan skrip yang memanggil `k2`, memakai folder sementara miliknya sendiri, dan menjalankan Python dalam mode terisolasi.

## Done when

- [x] Jalur kejadian nukitu ditelusuri dan dijelaskan di tiket: kenapa tujuh panggilan lolos dan empat ditolak.
- [x] Perintah pemilik dan pialang yang dijalankan dari skrip atau proses anak milik agen ditolak, juga bila skrip itu menghapus atau mengganti penanda perannya.
- [x] Pialang dan pemilik di sesi utama tetap bisa menjalankan semua perintah itu seperti biasa.
- [x] Ada tes otomatis untuk jalur yang lolos di nukitu, dan tes itu terbukti gagal bila perbaikannya dibatalkan.
- [x] Peran agen menyebut: pakai folder sementara milik sendiri, jalankan Python dalam mode terisolasi, dan jangan tinggalkan skrip yang memanggil `k2`; tetap dalam anggaran kata.
- [ ] Seluruh tes lulus.

## Out of scope

Memperbaiki catatan jawaban di papan nukitu; itu urusan sesi nukitu sendiri.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Jalur nukitu (log papan dan transkrip reviewer): reviewer menjalankan 'k2 test <id> --dir <scratchpad> -- python3 pw.py' tanpa -I. k2 test sengaja menghapus K2_ROLE/K2_AGENT dari lingkungan perintah yang diuji (agar tes proyek boleh memanggil k2), jadi semua proses di bawahnya tampak seperti sesi utama. Python mengimpor queue.py lama di folder skrip sebagai modul queue, dan isinya memanggil k2 answer: tujuh lolos tanpa nama peran (log 23:22:05-06 tanpa 'by'). Empat yang ditolak (261207212302 Q1-Q3, 261207212307 Q2) bukan ditolak penjaga peran, melainkan aturan tiket yang sedang dikerjakan: jawaban ulang wajib --agrees atau --differs.
- Penanda peran yang tak bisa dihapus: k2 membaca baris perintah proses leluhurnya (ps), tempat awalan hook 'export K2_ROLE K2_AGENT K2_BOARD' tetap ada walau lingkungan dikosongkan; leluhur terluar yang menang, jadi awalan palsu buatan skrip tidak mengganti peran. Peran itu berlaku hanya di papan yang sidiknya sama dengan K2_BOARD, supaya tes proyek di papan sementara tetap bebas. Awalan tanpa K2_BOARD (hook tak melihat papan, atau versi lama) tetap memakai lingkungan saja. Tidak berlaku di Windows (tanpa ps).
- Red-proof: pembacaan peran leluhur di core/cli.mjs, pengikatan ke papan (K2_BOARD), pilihan leluhur terluar di core/roles.mjs, K2_BOARD di awalan hook core/cmd-hook.mjs; all red

## Handoff
Penjaga peran tidak lagi hanya bergantung pada lingkungan. Hook kini menulis awalan 'export K2_ROLE=.. K2_AGENT=.. K2_BOARD=<sidik akar papan> K2_HOME=..'; awalan itu tinggal di baris perintah shell Claude Code. Di setiap perintah selain hook, k2 membaca leluhurnya lewat ps, mengambil awalan terluar, dan bila sidik papan yang dibuka sama, memulihkan K2_ROLE/K2_AGENT sebelum memutuskan. Jangan pindahkan perintah agen ke shell bersarang yang di-exec, dan jangan ubah bentuk awalan tanpa mengubah PREFIX di core/roles.mjs. k2 test tetap menghapus peran dari lingkungan agar tes proyek di papan sementara bebas. Teks peran menambah aturan folder sementara, python -I, dan skrip k2; anggaran kata tersisa sekitar 6.

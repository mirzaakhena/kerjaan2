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

- [ ] Jalur kejadian nukitu ditelusuri dan dijelaskan di tiket: kenapa tujuh panggilan lolos dan empat ditolak.
- [ ] Perintah pemilik dan pialang yang dijalankan dari skrip atau proses anak milik agen ditolak, juga bila skrip itu menghapus atau mengganti penanda perannya.
- [ ] Pialang dan pemilik di sesi utama tetap bisa menjalankan semua perintah itu seperti biasa.
- [ ] Ada tes otomatis untuk jalur yang lolos di nukitu, dan tes itu terbukti gagal bila perbaikannya dibatalkan.
- [ ] Peran agen menyebut: pakai folder sementara milik sendiri, jalankan Python dalam mode terisolasi, dan jangan tinggalkan skrip yang memanggil `k2`; tetap dalam anggaran kata.
- [ ] Seluruh tes lulus.

## Out of scope

Memperbaiki catatan jawaban di papan nukitu; itu urusan sesi nukitu sendiri.

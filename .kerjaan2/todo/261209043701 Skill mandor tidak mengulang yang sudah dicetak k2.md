---
type: task
priority: medium
lane: standard
blocked_by: []
related: []
touches: [skills/kerjaan2/SKILL.md, tests/k2.test.mjs]
created: 2026-12-09 04:37
---

## Background

Pemilik bertanya (9 Desember 2026): "menurutmu apakah bisa dioptimasi skill
ini?" tentang petunjuk mandor, lalu meminta tiket ini dibuat.

Usulan mandor: petunjuk mandor sudah memakai 2.498 dari 2.500 kata
anggarannya, jadi aturan baru apa pun harus menunggu ada kata yang dibuang.
Sebagian isinya mengulang apa yang sudah dicetak `k2` tepat saat dibutuhkan,
sehingga mandor membaca hal yang sama dua kali. Contoh:

- Setelah sebuah tiket masuk main, `k2 land` sudah mencetak perintah untuk
  menceritakan asumsi bisnis kepada pemilik dengan kata sehari-hari. Petunjuk
  mandor menuliskan perintah yang sama hampir kata per kata.
- Baris "menunggu agen" dan "agen terlalu lama" dari `k2 next` sudah
  menyebutkan kapan agen dilepas. Petunjuk mengulangnya dalam kalimat yang
  sulit diurai.
- Pertanyaan yang muncul selama pengerjaan, serta tindak lanjut dari asumsi
  yang dibatalkan atau tiket yang diterima pemilik, sudah datang lengkap
  dengan perintah pencatatnya.

Ada juga pengulangan di dalam petunjuk itu sendiri: "jangan membuka dengan
nomor tiket" ditulis dua kali, "satu per satu" tiga kali, dan ringkasan saat
papan menganggur disebut di dua tempat. Beberapa aturan juga berada di bagian
yang kurang cocok. Contohnya larangan memindah berkas tiket dengan tangan,
yang seharusnya masuk daftar "yang tidak pernah dilakukan mandor".

Taksiran mandor: 150–200 kata bisa kembali. Yang boleh dibuang hanya
cara menjalankan perintah yang sudah dicetak `k2`. Aturan kapan dan mengapa
tetap tinggal, misalnya tidak bertanya kepada pemilik selagi agen masih
bekerja.

## Request

(Ditulis planner dari Background, untuk disetujui pemilik.)

Petunjuk mandor dipadatkan: yang hanya mengulang cara menjalankan perintah
yang sudah dicetak `k2` tepat saat dibutuhkan dibuang, pengulangan di dalam
petunjuk itu sendiri disatukan, dan aturan yang salah tempat dipindah ke
bagian yang cocok. Aturan kapan dan mengapa tetap tinggal. Hasilnya ada ruang
untuk aturan mandor berikutnya.

## Done when

- [ ] Petunjuk mandor (beserta berkas contoh di sampingnya) sedikitnya 100 kata lebih pendek dari 2.498 kata sekarang.
- [ ] Setiap cara menjalankan perintah yang dibuang dari petunjuk ternyata dicetak `k2` pada saat dibutuhkan: dibuktikan dengan menjalankan perintah itu di papan coba-coba dan menunjukkan kalimatnya (misalnya asumsi bisnis setelah tiket masuk main, agen yang menunggu atau terlalu lama).
- [ ] Aturan kapan dan mengapa tetap ada, termasuk: tidak bertanya kepada pemilik selagi agen masih bekerja, pertanyaan satu per satu, tidak membuka dengan nomor tiket.
- [ ] "Jangan membuka dengan nomor tiket", "satu per satu" dan isi ringkasan saat papan menganggur masing-masing ditulis di satu tempat saja.
- [ ] Larangan memindah atau mengganti nama berkas tiket dengan tangan ada di daftar hal yang tidak pernah dilakukan mandor.
- [ ] Semua tes lulus, termasuk tes anggaran kata.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane standard: mengubah aturan yang dibaca mandor di setiap sesi; reviewer memastikan tidak ada aturan kapan/mengapa yang hilang
- Urutan: tiket pertama dari tiga. Ia membebaskan kata di petunjuk mandor (sekarang 2.498/2.500) yang dibutuhkan 261209044001 untuk menyatukan kalimat batas bisnis/teknis; 261209043702 menyusul setelahnya karena berkas yang sama.
- Bagian 'Ask the owner only an open business decision ... does a withdrawn offer refund the partner's fee?' di petunjuk mandor milik 261209044001: tiket ini tidak mengubahnya, supaya dua tiket tidak menulis kalimat yang sama.
- Batas bawah 100 kata dipilih supaya tiket bisa selesai tanpa membuang aturan kapan/mengapa; taksiran mandor 150-200 kata adalah sasaran, bukan syarat. Kalimat yang dipatok tes yang ada (mis. 'never open with a ticket number, question number or rule code', 'written in prose, one at a time') tetap ada; bila satu dipindah, tesnya ikut menunjuk tempat barunya, tidak dihapus.

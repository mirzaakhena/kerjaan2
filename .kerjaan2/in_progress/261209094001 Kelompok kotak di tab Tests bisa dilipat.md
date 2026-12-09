---
type: feature
priority: medium
lane: standard
blocked_by: []
related: []
touches: [viewer/web/tests.js, viewer/web/style.css, tests/viewer.test.mjs]
created: 2026-12-09 09:40
---

## Background

Pemilik (9 Desember 2026), dengan tangkapan layar
`/Users/mirza/Desktop/Screenshot 2026-12-09 at 09.38.41.png`: "Ternyata
meskipun sudah dibuat dalam bentuk block-block kecil begini masih cukup banyak
juga dan masih harus di scroll ke bawah. Saya ingin kamu buat bisa di
collapse dong"

Di tangkapan layar itu, tiket 261208054901 sedang menjalankan tes submit:
2.390 tes lulus, 2.291 di antaranya berada di satu kelompok "Outside any
group". Kotak-kotaknya memenuhi laci tiket dan masih harus digulir jauh ke
bawah.

Catatan mandor: hampir semua tes di sana jatuh ke satu kelompok besar (asumsi
bisnis A1 tiket 261208151201: tes di luar describe dikumpulkan dalam satu
kelompok). Melipat per kelompok saja akan menyembunyikan semuanya atau tidak
sama sekali; bentuk lipatannya ditanyakan ke pemilik.

## Request

Di tab Tests pada laci tiket, setiap kelompok kotak bisa dilipat dan
dibuka dengan mengeklik judulnya. Bawaannya terlipat: judul kelompok
menampilkan jumlah tesnya dan satu batang ringkas yang menunjukkan
perbandingan lulus, gagal, dan dilewati, sehingga jalan tes bisa dipantau
tanpa menggulir. Kelompok yang punya tes gagal terbuka sendiri.

## Done when

- [x] Saat tab Tests dibuka, setiap kelompok tampil terlipat: satu baris judul berisi nama kelompok, jumlah tes, dan satu batang ringkas yang panjang tiap warnanya sebanding dengan jumlah tes lulus, gagal, dan dilewati.
- [x] Mengeklik judul kelompok membuka kotak-kotaknya; mengeklik lagi melipatnya.
- [x] Kelompok yang punya tes gagal, atau kelompok yang gagal sendiri, terbuka tanpa diklik.
- [x] Selama kelompok masih berjalan, batang ringkasnya terlihat berjalan (tes yang sedang berjalan ditandai di batang) dan angkanya bertambah tanpa memuat ulang halaman.
- [x] Kelompok yang dibuka atau dilipat pemilik tetap seperti itu saat halaman diperbarui otomatis selagi tes berjalan.
- [x] Panel tes gagal tetap tampil di atas, dan mengeklik tes di sana membuka kelompoknya serta menunjukkan kotaknya.
- [x] Tes viewer membuktikan keadaan terlipat, terbuka, terbuka sendiri karena gagal, dan batang ringkas untuk satu kelompok besar dan beberapa kelompok; seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Pemilik memilih bentuk lipatan A (9 Desember 2026): per kelompok, terlipat sejak awal, judul berisi jumlah dan batang ringkas, kelompok dengan tes gagal terbuka sendiri. Pilihan lain: B terbuka sejak awal, C satu lipatan untuk seluruh area.
- Lane standard: tampilan saja, tetapi reviewer melihatnya di browser; lampu kartu review masuk lewat lane light tanpa pernah dilihat siapa pun
- Keadaan buka/lipat kelompok dicatat hanya saat pembaca mengeklik judulnya, bukan dibaca dari DOM tiap pembaruan: kalau dibaca tiap pembaruan, kelompok yang terlipat sebelum ada tes gagal tidak akan pernah terbuka sendiri.

## Handoff
Setiap kelompok kotak di tab Tests kini <details data-tgroup="kind:indeks">: judulnya nama, jumlah tes selesai, dan batang .tbar (flex-grow per lulus/gagal/dilewati, segmen biru berkedip untuk tes berjalan). Bawaannya terlipat, terbuka sendiri bila ada tes gagal atau kelompoknya gagal. Pilihan pembaca disimpan di TS.groupOpen (app.js) lewat klik judul dan menang atas aturan gagal; dihapus per jenis run saat run baru dimulai. Klik tes di panel Failed membuka kelompoknya. Saat terlipat, data-newest pindah ke summary supaya mengikuti tes terbaru tetap jalan. Jangan sampai: kotak di kelompok terlipat diberi data-newest, atau keadaan dibaca dari DOM saat paint (akan mengunci kelompok tertutup sebelum gagal).

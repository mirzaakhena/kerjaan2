---
type: task
priority: medium
lane: standard
labels: []
blocked_by: []
related: [261202100301]
touches: []
created: 2026-12-02 10:45
---

## Background

Pemilik (2026-12-02, sesi di proyek skeleto) menyatakan ia sering kesulitan memahami cara pialang menjelaskan, dan menyebut itu kasus nyata yang ia alami. Dalam satu sesi panjang ia meminta pialang mengulang penjelasan sedikitnya enam kali. Contoh nyata:

1. Pialang menulis "pertanyaan 133002 Q1" lalu langsung bertanya "3-14 atau 3-20?". Pemilik: "Saya tidak paham 133002 Q1". Pialang memakai nomor tiket dan nomor pertanyaan sebagai judul, dan rentang butir tanpa menjelaskan apa isinya.
2. Pialang menawarkan "satu tempat" atau "dua tempat" untuk dua pemeriksa yang mengecek hal yang sama. Pemilik: "saya masih belum paham soal dua tempat". Pialang tidak menceritakan dulu situasinya (apa yang diperiksa, oleh siapa, kenapa ada dua).
3. Pialang bertanya "tiket 133007 Q1, perbarui atau di samping?". Pemilik: "saya enggak paham", lalu meminta diingatkan tentang apa tiket itu. Pertanyaan yang sama kemudian gagal lagi untuk Q2.
4. Pialang menyebut penanda `TechDebt`, `Decision`, `Recommendation`, `Planned`, `Shortcut`, dan `Step` tanpa menjelaskan apa fungsinya dan kapan masing-masing ditulis. Pemilik meminta pialang menjelaskan fungsi tiap penanda, kapan ia merujuk atau dirujuk, dan menunjukkan bentuknya di kode.
5. Viewer menampilkan kapsul "4 waiting for the owner" tanpa menjelaskan menunggu apa, di mana, dan apa yang harus dilakukan; pemilik menilainya membingungkan.

Pola penyebabnya, menurut pengakuan pialang: membuka dengan kode internal (nomor tiket, nomor pertanyaan, kode aturan seperti UTG-8, "gelombang"), menganggap pemilik mengingat konteks yang baru dibaca pialang, memakai istilah tanpa menjelaskannya, memuat banyak hal dalam satu pesan, dan menaruh rekomendasi sebelum alasannya sehingga pemilik diminta setuju sebelum paham. Di proyek skeleto pialang sudah menyimpan pelajaran ini di memori proyek, tetapi pemilik ingin ini menjadi standar skill untuk semua proyek, bukan memori satu proyek. Tiket 261202100301 mengatur bentuk bertanya (satu per satu, tertulis); tiket ini mengatur mutu penjelasannya.

## Request

Tetapkan di skill `kerjaan2` standar penjelasan pialang kepada pemilik, untuk setiap pertanyaan, laporan, dan jawaban atas "saya tidak paham": mulai dari situasi dalam kata biasa dengan satu contoh nyata dari kode, tiket, atau tampilan; sebut benda dengan namanya (nomor tiket hanya sebagai rujukan kedua); jelaskan istilah saat pertama dipakai; uraikan akibat tiap pilihan sebelum rekomendasi; satu pesan satu gagasan, laporan dipisah dari pertanyaan; dan bila pemilik berkata tidak paham, jelaskan ulang dari awal dengan contoh lain, bukan versi lebih pendek dari teks yang sama.

## Done when

- [ ] Skill memuat standar penjelasan di atas dalam bahasa Inggris, singkat dan bisa dijalankan (urutan: situasi, contoh nyata, akibat pilihan, rekomendasi, satu pertanyaan), termasuk larangan membuka dengan kode internal tanpa penjelasan dan kewajiban mendefinisikan istilah saat pertama dipakai.
- [ ] Skill menyebut cara menangani "saya tidak paham": jelaskan ulang dari awal dengan contoh lain, tunjukkan bentuk nyata di kode atau tiket bila diminta, lalu ulangi pertanyaan yang sama; jangan melanjutkan sebelum pemilik paham.
- [ ] Skill memuat lima contoh nyata di Background sebagai contoh buruk beserta bentuk perbaikannya, atau merujuk ke tempat contoh itu disimpan, supaya sesi berikutnya tahu seperti apa "kurang jelas" itu.
- [ ] Peran perencana dan pekerja yang menulis pertanyaan untuk pemilik (`k2 ask`) mengikuti standar yang sama: pertanyaan ditulis agar bisa dipahami tanpa membaca tiketnya.
- [ ] Tidak ada bagian skill, peran, atau dokumen yang bertentangan dengan standar ini atau dengan tiket 261202100301; seluruh tes lulus.
- [ ] (owner) Dalam sesi baru yang memakai plugin ini, sebuah pertanyaan tiket datang dimulai dari situasi dengan contoh, tanpa kode internal tanpa penjelasan.

## Out of scope

Bentuk pertanyaan (satu per satu, tertulis, tanpa dialog pilihan): itu tiket 261202100301. Mengubah isi perintah `k2`.

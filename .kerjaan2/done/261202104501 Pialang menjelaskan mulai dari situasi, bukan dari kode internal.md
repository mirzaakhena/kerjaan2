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

- [x] Skill memuat standar penjelasan di atas dalam bahasa Inggris, singkat dan bisa dijalankan (urutan: situasi, contoh nyata, akibat pilihan, rekomendasi, satu pertanyaan), termasuk larangan membuka dengan kode internal tanpa penjelasan dan kewajiban mendefinisikan istilah saat pertama dipakai.
- [x] Skill menyebut cara menangani "saya tidak paham": jelaskan ulang dari awal dengan contoh lain, tunjukkan bentuk nyata di kode atau tiket bila diminta, lalu ulangi pertanyaan yang sama; jangan melanjutkan sebelum pemilik paham.
- [x] Skill memuat lima contoh nyata di Background sebagai contoh buruk beserta bentuk perbaikannya, atau merujuk ke tempat contoh itu disimpan, supaya sesi berikutnya tahu seperti apa "kurang jelas" itu.
- [x] Peran perencana dan pekerja yang menulis pertanyaan untuk pemilik (`k2 ask`) mengikuti standar yang sama: pertanyaan ditulis agar bisa dipahami tanpa membaca tiketnya.
- [x] Tidak ada bagian skill, peran, atau dokumen yang bertentangan dengan standar ini atau dengan tiket 261202100301; seluruh tes lulus.
- [ ] (owner) Dalam sesi baru yang memakai plugin ini, sebuah pertanyaan tiket datang dimulai dari situasi dengan contoh, tanpa kode internal tanpa penjelasan.

## Out of scope

Bentuk pertanyaan (satu per satu, tertulis, tanpa dialog pilihan): itu tiket 261202100301. Mengubah isi perintah `k2`.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Teks aturan agen dibatasi 6.000 kata (keputusan di blueprint); kini 5.998. Lima contoh penjelasan kurang jelas beserta perbaikannya (mis. 'Question 133002 Q1: lines 3-14 or 3-20?') ada di explaining.md di samping skill, sekitar 220 kata, dibaca mandor bila perlu. (a) Anggaran jadi 6.250 dan berkas itu ikut dihitung: batas bergeser sekali, tak ada aturan dipotong. (b) Tetap 6.000, pangkas sekitar 220 kata aturan lain: keputusan lama melemah dan perlu Anda tinjau. (c) Buang berkas contoh: proyek lain tak punya contoh pembanding. Saran saya (a), karena memotong aturan teruji lebih berisiko. Pilih mana?
  → a (owner, 2026-12-07)

## Assumptions
- A1 [unseen] Urutan baru (situasi, contoh, akibat pilihan, rekomendasi, pertanyaan) mengganti aturan 'rekomendasi dan alasannya lebih dulu' dari tiket 261202100301; bagian lain tiket itu tetap
  Why: Request dan Done when tiket ini meminta akibat tiap pilihan sebelum rekomendasi; keduanya tidak bisa berlaku bersamaan
  If wrong: Kembalikan urutan rekomendasi lebih dulu di SKILL.md, CLAUDE.md, README, blueprint, dan uji
- A2 [unseen] Lima contoh nyata disimpan di skills/kerjaan2/explaining.md, dibaca mandor bila perlu, dan tidak dihitung dalam anggaran 6.000 kata
  Why: Anggaran sudah hampir penuh (5.998 kata); Done when membolehkan merujuk ke tempat contoh disimpan, dan berkas di samping skill ikut terpasang bersama plugin
  If wrong: Pindahkan contoh ringkas ke SKILL.md dan pangkas aturan lain, atau masukkan explaining.md ke uji anggaran

## Manual checks
- M1 [waiting] (item 6) 1. Jalankan /plugin update kerjaan2 sampai versi 0.23.0, lalu buka sesi baru di proyek dengan papan kerjaan2.
  2. Buat tiket yang punya hal belum jelas lalu minta mandor merencanakannya, atau tunggu baris OWNER.
  3. Baca pertanyaan pertama yang datang: harus dibuka dengan situasi dalam kata biasa dan satu contoh nyata, lalu akibat tiap pilihan, lalu rekomendasi, lalu satu pertanyaan; tanpa nomor tiket atau kode aturan sebagai pembuka.
  4. Balas 'saya tidak paham': mandor harus menjelaskan ulang dari awal dengan contoh lain lalu mengulang pertanyaan yang sama.

## Handoff
Bagian The owner di SKILL.md menetapkan standar penjelasan ke pemilik: situasi dengan contoh nyata, akibat tiap pilihan, rekomendasi, satu pertanyaan; tanpa kode internal sebagai pembuka; istilah dijelaskan; laporan terpisah dari pertanyaan; penanganan 'tidak paham'. Ini mengganti 'rekomendasi lebih dulu' dari tiket 261202100301 (A1). Lima kasus buruk dan perbaikannya di skills/kerjaan2/explaining.md. Atas jawaban Q1 anggaran kata naik ke 6.250 dan uji menghitung setiap berkas di skills/kerjaan2/; total kini 6.221. Format k2 ask --blocking di peran perencana dan pekerja ikut berubah. Versi 0.23.0.

## Review
- 2026-12-02 standard, round 1, at 62d4c6d: sent back.
  1: terpenuhi. SKILL.md bagian The owner memuat urutan, larangan kode internal, definisi istilah; uji 'the foreman explains from the situation...' lulus lewat k2 test (teks dan urutan).
  2: terpenuhi. SKILL.md: jelaskan ulang dari awal dengan contoh lain, tunjukkan bentuk nyata bila diminta, ulangi pertanyaan, jangan lanjut sebelum paham; diperiksa uji yang sama, lulus.
  3: GAGAL, cara memenuhinya melanggar CLAUDE.md: 'The text agents read (skills/, roles/, agents/) has a budget of 6,000 words'. explaining.md ada di skills/ dan dibaca mandor; wc -w: SKILL.md+roles/*+agents/* = 5998, explaining.md = 485, total 6483. Blueprint baris 340: anggaran 6.000 kata 'untuk skill dan semua peran'; CLAUDE.md: 'Never undo a decision recorded there without asking the owner'. Pengecualian ini hanya asumsi A2 (unseen), tapi ditulis sebagai aturan di CLAUDE.md (Layout: 'outside the word budget') dan di blueprint baris 1063, di bagian yang dibuka 'Keputusan pemilik'. Isi lima kasus sendiri baik.
  3 perbaikan: muatkan dalam anggaran (total termasuk explaining.md <= 6000, berkas itu masuk uji anggaran), ATAU k2 ask --blocking ke pemilik dan bangun opsi rekomendasi; selama belum dijawab, hapus klaim 'di luar anggaran' dari CLAUDE.md dan blueprint, jangan sebut keputusan pemilik.
  4: terpenuhi. roles/planner.md dan roles/worker.md (blok @@ always) memakai format baru plus 'understood without reading the ticket; terms defined'; uji lulus. Isi brief tidak bisa saya cetak (k2 init/new ditolak untuk reviewer), dinilai dari tag blok.
  5: grep -rni recommend di skills/, roles/, agents/, README, CLAUDE.md, handoff-viewer: tak ada sisa 'recommendation first'. Tes penuh lulus pada 440e4c5277 menurut k2; tiga uji terkait saya ulang lewat k2 test, lulus.
  6: (owner) M1 bisa diikuti dari awal sampai yang harus terlihat; tidak memblokir.
  note: repo tidak punya skrip/CI pemeriksa lain selain uji.
- 2026-12-07 standard, round 2, at 398564f: passed.
  1: dibawa dari ronde 1; SKILL.md tidak berubah sejak 62d4c6d; uji 'explains from the situation' lulus lagi lewat k2 test.
  2: dibawa dari ronde 1, kode tidak berubah; uji yang sama lulus.
  3: temuan ronde 1 beres sesuai jawaban Q1 (a): uji anggaran menghitung semua berkas skills/kerjaan2/ dan menuntut explaining.md; wc -w = 6221 <= 6250, uji lulus. Klaim 'di luar anggaran' hilang dari CLAUDE.md dan blueprint. Lima Unclear/Clear tetap (uji lulus).
  4: dibawa dari ronde 1; roles/planner.md dan roles/worker.md tidak berubah.
  5: 6.000 tersisa hanya di blueprint baris 23 dan 340, diganti bagian baru (bagian akhir menang); README/CLAUDE.md 6.250. Tes penuh lulus pada 724ec83522 menurut k2; tiga uji terkait saya ulang, lulus.
  6: (owner) M1 tetap bisa diikuti dari awal; tidak memblokir.
  note: tidak ada skrip/CI pemeriksa lain selain uji.

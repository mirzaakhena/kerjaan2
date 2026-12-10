---
type: feature
priority: high
lane: standard
blocked_by: []
related: [261210101302, 261210101301]
touches: []
created: 2026-12-10 12:56
---

## Background

Pemilik (10 Desember 2026): "Saya sebenarnya menghendaki implementasi dan
pengujian yang sederhana ditahap awal. Bukan yang langsung masuk ke
implementasi dan pengujian yang kompleks dan mendalam di setiap penjuru
cases. Jadi bayangkan begini, semua implementasi sudah jadi dan siap pakai,
tetapi mungkin masih ada peluang pengujian lain dilain waktu."

Contoh pemilik, 10 use case. Sekarang: use case 1 dikerjakan dengan tes
mendalam dan lama, lalu use case 2, lalu 3, dan seterusnya; "temuan
pengerjaan UseCase 3 malah mengubah lagi UseCase 1 beserta testnya". Yang
diinginkan: "test-nya sederhana saja, yang penting positive skenario
tercapai dulu. Kerjakan UseCase 1 sampai 10 sampai selesai beserta test yang
sederhana. Untuk test yang lebih dalam bisa ditunda sampai semua UseCase
selesai."

Berhasil kalau: semua use case selesai dan siap pakai lebih dulu dengan tes
jalur utama, dan pengujian mendalam dikerjakan sesudahnya, sehingga temuan
di use case belakangan tidak membongkar tes mendalam use case awal.

Catatan mandor, keadaan sekarang:
- brief worker menyuruh menelusuri setiap jalan keluar sampai ujung (batal,
  kembali, jalur galat) dan menguji aturan atas banyak kasus per kasus;
- reviewer membuktikan setiap butir dengan menjalankan sesuatu; di lane
  strict ia merusak kode untuk melihat apakah tes menangkapnya;
- usulan Nukitu 261210101302 (dua reviewer, satu "pematah") justru
  memperdalam pengujian per tiket: arahnya berlawanan dengan permintaan ini.
Yang perlu diputuskan pemilik, antara lain: kapan tahap pendalaman dimulai
dan siapa yang memulainya; apakah lane strict (uang, login, data) tetap
diuji mendalam sejak awal; bagaimana Done when dan reviewer membedakan
"jalur utama" dari "pendalaman".

### Brainstorming dengan pemilik, 10 Desember 2026 (wacana, belum keputusan)

Pemilik membukanya sebagai diskusi terbuka: "apa yang kita bicarakan disini
adalah wacana dan ide bukan patokan dan kepastian."

Kegelisahan pemilik: prosesnya lama dan berlarut-larut, terasa over
engineering; kasus yang berbahaya dan kritikal ditangani "seakan-akan
aplikasi ini dengan segera akan diakses oleh ribuan user", dengan banyak
skenario negatif dan banyak tes, padahal pemilik ingin menyelesaikan use
case lain dulu. Sisa kasus pinggir yang kompleks "seharusnya bisa menjadi
bagian dari tech debt. Dan bisa dikerjakan disaat saya tidur." Ini bukan
hanya soal tes yang sederhana, tetapi juga implementasi yang sederhana.

Definisi "sederhana" (usulan mandor, disetujui pemilik sebagai arah): jalur
utama setiap use case jalan, untuk orang biasa yang melakukan hal biasa, dan
tidak merusak yang sudah jalan. Implementasi hanya yang dibutuhkan jalur
utama; tes satu per butir Done when yang membuktikan hasilnya, plus tes lama
tetap lulus; reviewer menilai hanya butir wajib.

Grading kasus pinggir (usulan mandor, disetujui pemilik sebagai arah):
sebuah kasus wajib sekarang bila salah satu jawabannya "ya", selain itu
ditunda sebagai tiket utang teknis:
1. Jalur utama gagal tanpa ini? (contoh: kelompok di tab Tests terlipat
   sendiri setiap kali tes selesai, tiket 261209094001)
2. Kerusakannya permanen atau tak terlihat (uang, data, akses)? Pemilik
   menolak gagasan "tahap" aplikasi yang tetap ("tahapan ini tidak bisa
   dinyatakan dengan 2 atau 3 fase saja"); usulan pengganti: untuk kasus
   seperti ini planner bertanya ke pemilik per kasus, "sekarang atau
   ditunda?" (contoh: Saldo −1.460.000 dengan dua backend di Nukitu)
3. Bila ditunda, memperbaikinya nanti memaksa membongkar yang sudah dibangun
   (bentuk data, antarmuka)? Maka minimal jangan menutup pintunya.

Arah dari pemilik: "Mungkin ini semua adalah tentang menyederhanakan done
when." Satu fitur dipecah menjadi seri tiket kecil: tiket pertama skenario
positif yang harus tercapai; tiket berikutnya menangani kasus pinggir atau
skenario negatif, juga dipecah dan berseri, tidak disatukan. Aturan worker
"follow every way out to its end (cancel, back, the error path)" harus
diperbaiki. "Pemecahan tiket adalah tanggung jawab bersama."

Koreksi dan tambahan mandor atas arah itu (belum diputuskan):
- planner memecah fitur menjadi seri sebelum mulai; worker tidak memecah
  sendiri (ia tidak boleh membuat atau memindah tiket) tetapi mencatat
  temuan sebagai tindak lanjut dengan langkahnya, lalu tetap menyelesaikan
  jalur utamanya; reviewer menolak hanya bila butir Done when tidak
  terpenuhi, temuan lain menjadi tindak lanjut. Contoh: tiket 261210123801
  ditolak di putaran 1 karena dua penulisan langka ("1. A.\n2.B.") padahal
  jalur utamanya sudah benar; dengan aturan ini ia lulus dan dua kasus itu
  menjadi tindak lanjut;
- jangan terlalu kecil: tiap tiket punya biaya tetap (di kerjaan2 satu jalan
  tes penuh sekitar 9 menit, ditambah reviewer), jadi tiket lanjutan berisi
  satu kelompok kasus sejenis, bukan satu kasus;
- tiket lanjutan menunggu di backlog sebagai utang teknis; pemilik yang
  memutuskan kapan diantrekan (misalnya sekaligus sebelum tidur);
- usulan Nukitu 261210101302 (dua reviewer, satu "pematah") cocok untuk
  seri utang teknis itu, bukan untuk tiket jalur utama.

Syarat dari pemilik: "untuk setiap ticket tech-debt yang lahir dari
implementasi tiket sebelumnya yang ditunda, harus bisa ada reference
link-nya". Sekarang tindak lanjut sudah tertaut dua arah (contoh: 261210131301
mencatat related 261209120401 dan "Lahir dari tindak lanjut F1"; tiket asal
mencatat F1 → 261210131301; viewer menjadikan nomor tiket tautan). Yang
perlu dijamin: kasus yang ditunda planner saat memecah juga tertaut dua arah.

## Request

## Done when

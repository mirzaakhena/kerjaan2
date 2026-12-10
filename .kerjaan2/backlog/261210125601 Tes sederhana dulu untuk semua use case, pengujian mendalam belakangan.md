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

## Request

## Done when

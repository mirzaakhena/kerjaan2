---
type: feature
priority: high
lane: standard
blocked_by: []
related: [261210125601, 261209101101, 261210154101]
touches: [core/cmd-work.mjs, core/cli.mjs, roles/worker.md, docs/blueprint.md, README.md, tests/k2.test.mjs]
created: 2026-12-10 15:30
---

## Background

Pemilik (10 Desember 2026), dalam brainstorming tiket 261210125601: "Saya
merasa lebih worthed untuk menjalankan test penuh secara berkala daripada
setiap kali merge. Jadi foreman bisa menawarkan kepada user. Mungkin bisa
diberikan batasan jumlah tiket tertentu sehingga bisa mentrigger untuk
mengingatkan. Tapi ini hanya sebatas mengingatkan saja, bukan memaksakan atau
otomatis jalan. Tiket hanya menjalankan test yang terisolasi saja, tidak
menyeluruh. Jika ini diterapkan, tentunya akan mempercepat pekerjaan suatu
tiket." Pemilik ingin "1 tiket bisa jalan under 5 menit".

Berhasil kalau: sebuah tiket diserahkan dan masuk main hanya dengan tes
tiketnya sendiri, dan tes penuh dijalankan bila pemilik menerima tawaran
mandor, yang muncul setelah sejumlah tiket masuk main.

Data (dihitung mandor dari log 12 papan, 10 Desember 2026): sekitar 1.970
jalan tes penuh, sekitar 407 gagal (bercampur: kebanyakan kemungkinan tes
tiket itu sendiri; log tidak mencatat tes mana yang gagal); hanya 7 kali tes
gagal saat merge tanpa konflik git, yaitu tiket yang lulus sendirian rusak
setelah digabung. Di kerjaan2 satu jalan tes penuh sekitar 9 menit, dan satu
tiket bisa menjalankannya 2–3 kali.

Catatan mandor (belum keputusan):
- janji `k2` sekarang, "Nothing enters main but content the tests passed on,
  exactly", berubah menjadi "lulus tes tiketnya sendiri"; perlu dicoret
  resmi di blueprint;
- siapa menentukan tes yang terkait: usulan, worker menyebut perintah tes
  tiketnya saat submit, k2 mencatatnya, reviewer memeriksa bahwa tes itu
  membuktikan Done when;
- bila tes penuh berkala gagal, kerusakan berasal dari tiket yang masuk
  sejak tes penuh terakhir; k2 menyebut daftarnya, mandor membuat satu tiket
  perbaikan yang tertaut ke tiket-tiket itu;
- pemicu pengingat: setelah N tiket masuk main sejak tes penuh terakhir (N
  per papan), sebelum rilis, dan saat papan menganggur; semuanya hanya
  tawaran;
- bersinggungan dengan 261209101101 (tes yang gagal dijalankan lebih dulu).

Planner (10 Desember 2026) memecah tiket ini: di sini tiket masuk main
dengan tesnya sendiri; tes penuh berkala yang ditawarkan mandor pindah ke
261210154101.

## Request

Worker menyebut perintah tes tiketnya sendiri saat menyerahkan tiket; k2
menjalankan hanya perintah itu, saat diserahkan dan saat masuk main, pada isi
yang persis sama dengan yang akan masuk main, dan mencatatnya di tiket.
Reviewer tahu perintah itu dan menilai apakah ia membuktikan Done when.
Tiket yang tidak menyebut perintahnya diuji dengan tes penuh seperti
sekarang. Janji "yang masuk main lulus seluruh tes" diganti resmi menjadi
"lulus tes tiketnya sendiri".

## Done when

- [ ] Di papan coba, tiket yang diserahkan dengan perintah tes sendiri hanya menjalankan perintah itu (bukan tes penuh papan), dan riwayat tiket mencatat perintah tersebut beserta hasilnya.
- [ ] Tiket itu masuk main hanya bila perintah tesnya sendiri lulus pada isi yang persis akan masuk; bila main bergerak sebelum ia masuk, perintah yang sama dijalankan lagi pada isi gabungan, dan gagal berarti tidak ada yang digabung dan tiket kembali ke worker-nya.
- [ ] Perintah tes tiket gagal saat diserahkan: tiket tidak diserahkan, seperti tes yang gagal sekarang.
- [ ] Tiket yang diserahkan tanpa menyebut perintah tes diuji dengan tes penuh papan, seperti sekarang.
- [ ] Brief reviewer menyebut perintah tes tiket itu dan bahwa ia lulus pada isi yang ditinjau; brief worker menjelaskan cara menyebutnya dan bahwa tes itu harus membuktikan butir Done when dan menjalankan tes bagian yang disentuh.
- [ ] Cetak biru mencoret janji "yang masuk main selalu persis isi yang ujinya lulus" dan menggantinya dengan "lulus tes tiketnya sendiri", dengan kata pemilik dan tanggalnya; README ikut.
- [ ] Setiap brief tetap dalam anggaran katanya, dan seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Assumptions
- A1 [business] Tiket yang tidak menyebut perintah tes sendiri diuji dengan tes penuh papan seperti sekarang
  Why: Aman sebagai bawaan: papan tanpa kebiasaan baru tetap berperilaku seperti dulu, dan worker yang tidak yakin bisa memilih tes penuh
  If wrong: Jadikan perintah tes tiket wajib saat submit

## Decisions
- Lane standard: mengubah jaminan saat merge, tetapi bukan uang, login, izin atau data yang tak bisa dipulihkan; reviewer dibutuhkan
- Menunggu 261210101301 masuk main (serial): ikut menyunting brief worker, dan mengubah submit dan land yang menjadi pijakan semua tiket. Dipecah: tes penuh berkala ke 261210154101 yang blocked_by tiket ini
- Perintah tes tiket disebut worker saat submit (misalnya k2 submit <id> --tests "<perintah>"; bentuk persisnya pilihan worker), dicatat di log tiket, dan dipakai lagi oleh submit berikutnya dan oleh land tanpa disebut ulang sampai diganti. Pencocokan hasil lulus dengan sidik jari isi tetap seperti sekarang, hanya perintahnya yang menjadi perintah tiket itu; jalan tes tetap lewat batas waktu, giliran tes dan berkas progres yang sama sehingga viewer menampilkannya seperti biasa
- Integrasi setelah main bergerak (worker menggabung main dengan tangan) juga menjalankan perintah tes tiket itu, dan 'nothing proved the merged state' tidak lagi berlaku bila perintah tiket lulus pada isi gabungan
- Brief worker untuk kerjaan2 sendiri: perintah tes tiket ditulis dengan --test-name-pattern berulang atau berkas tes yang disentuh, tanpa | atau spasi di pola (pelajaran papan); tiket yang menyunting teks agen menyertakan tes anggaran kata

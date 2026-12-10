---
type: feature
priority: high
lane: standard
blocked_by: []
related: [261210101302, 261210101301]
touches: [roles/worker.md, roles/reviewer.md, roles/planner.md, docs/blueprint.md]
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

Arah pemilik dalam brainstorming di atas menjadi aturan agen: setiap tiket
mengerjakan jalur utamanya dulu (orang biasa melakukan hal biasa, tanpa
merusak yang sudah jalan), dengan implementasi dan tes sesederhana yang
dibutuhkan butir Done when-nya; kasus pinggir yang tidak lolos tiga
pertanyaan penilaian ditunda sebagai tiket utang teknis di backlog, berseri,
berkelompok menurut jenis, dan tertaut dua arah ke tiket asalnya. Pemilik
memutuskan kapan utang teknis itu diantrekan.

## Done when

- [ ] Brief worker tidak lagi menyuruh menelusuri setiap jalan keluar sampai ujung dan menguji aturan per kasus; ia menyuruh membangun jalur utama tiap butir Done when dengan satu tes per butir yang membuktikan hasilnya, dan tes lama tetap lulus.
- [ ] Brief worker memuat tiga pertanyaan penilaian: kasus di luar Done when dibangun sekarang hanya bila jalur utama gagal tanpanya, atau bila menundanya memaksa membongkar yang sudah dibangun (cukup jangan menutup pintunya); kerusakan permanen atau tak terlihat (uang, data, akses) ditanyakan ke pemilik "sekarang atau ditunda"; selain itu kasusnya dilaporkan sebagai temuan di luar tiket dengan langkahnya, tidak dibangun.
- [ ] Brief reviewer menolak hanya bila butir Done when tidak terpenuhi atau buktinya palsu, sesuatu yang sudah jalan menjadi rusak, atau aturan proyek dilanggar; cacat pada kasus pinggir di luar Done when menjadi tindak lanjut cacat, bukan penolakan. Contoh: penolakan putaran 1 tiket 261210123801 (dua penulisan langka) menurut brief baru menjadi tindak lanjut.
- [ ] Brief planner menyuruh memecah fitur menjadi seri sebelum mulai: tiket pertama skenario positif; kasus pinggir dan skenario negatif menjadi tiket lanjutan berisi satu kelompok kasus sejenis, menunggu di backlog, dan tertaut dua arah ke tiket asalnya (related di kedua tiket dan baris "Lahir dari" di Background tiket lanjutan).
- [ ] Brief planner menyuruh menanyakan setiap kasus kerusakan permanen atau tak terlihat kepada pemilik sebagai pertanyaan memblokir "sekarang atau ditunda", per kasus.
- [ ] Cetak biru mencatat keputusan ini dengan kata pemilik dan tanggalnya: definisi "sederhana", tiga pertanyaan penilaian, pemecahan berseri, tautan dua arah, dan pemilik yang memutuskan kapan utang teknis diantrekan; aturan lama yang diganti dicoret di sana.
- [ ] Setiap brief tetap dalam anggaran katanya, dan seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Assumptions
- A1 [business] Lane strict tetap membuktikan tes yang ada bisa gagal (red-proof) seperti sekarang; aturan 'jalur utama dulu' berlaku untuk semua lane, dan kasus berbahaya ditanyakan per kasus lewat pertanyaan kedua penilaian
  Why: Pemilik menolak tahap aplikasi yang tetap dan memilih bertanya per kasus; red-proof hanya membuktikan tes atas yang dibangun, bukan menambah kasus
  If wrong: Tambahkan di brief strict bahwa kasus pinggir lane strict dikerjakan sejak awal
- A2 [business] Arah pemilik dan koreksi mandor di brainstorming (bertanda wacana) dibaca sebagai keputusan untuk tiket ini
  Why: Pemilik meminta tiket ini dijalankan sekarang tanpa menunggu; mandor menyampaikan bahwa arah pemilik dianggap sudah diputuskan dan koreksi mandor sebagai bacaan bawaan
  If wrong: Ubah aturan di brief dan cetak biru yang tidak disetujui pemilik

## Decisions
- Lane standard: hanya teks agen dan cetak biru, tetapi mengubah cara semua agen bekerja; reviewer dibutuhkan
- Jalan bersama 261210131301 dan 261210153701: menyentuh brief worker, reviewer, planner dan cetak biru; tidak menyentuh viewer, teks mandor atau CLAUDE.md. 261210101301 dan 261210153001 menunggu tiket ini karena ikut menyunting brief worker
- Satu tiket, tidak dipecah walau menyentuh tiga peran: ketiga aturannya saling bergantung (yang ditunda worker harus ditangkap reviewer dan planner sebagai tindak lanjut) dan semuanya menyunting berkas yang sama; Done when 7 butir
- Anggaran: brief worker terbesar sekitar 1.443 dari 1.500 kata, planner sekitar 1.399 dan harus menyisakan 100 kata. Aturan baru mengganti aturan lama (hapus 'Follow every way out ...', persempit 'a real bug in the changed code' di reviewer, gabungkan dengan aturan 'Too big?' di planner); bila masih kurang, padatkan kalimat lain tanpa mengubah maknanya
- Worker tidak memecah tiket sendiri (ia tidak boleh membuat atau memindah tiket): kasus yang ditunda masuk 'Outside the ticket' di laporannya dengan langkah reproduksi, dan mandor membuatnya tindak lanjut seperti sekarang; reviewer memakai k2 followup defect. Keduanya sudah membuat tautan dua arah
- Worker yang menemukan kasus kerusakan permanen atau tak terlihat di tengah kerja memakai jalur yang ada: k2 ask --blocking 'sekarang atau ditunda', lalu membangun pilihan yang ia sarankan; tiket ditahan sebelum merge sampai pemilik menjawab
- Diralat: tidak jalan bersama; menunggu 261210131301 dan 261210153701 masuk main, agar tiga tes penuh tidak berjalan serentak di mesin ini (261209101602 pernah berhenti karena batas waktu tes saat beberapa tes berjalan)

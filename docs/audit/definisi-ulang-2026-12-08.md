<!-- Salinan dokumen claude.ai "Definisi ulang kerjaan2" (https://claude.ai/artifact/S3byDak6GTD4y62QafH7dD), revisi 43, diambil 2026-12-08 oleh mandor sebagai sumber tiket 261208184401. Pilihan status dari daftar tarik ditulis sebagai teks. -->

# Definisi ulang kerjaan2

2026-12-08 · @Mesat Dev

## Apa dan gunanya

Status: disepakati pemilik, 8 Desember 2026.

**Apa.** Cara bagi satu orang untuk menyerahkan banyak pekerjaan pengembangan kepada agen AI, selama berhari-hari atau berminggu-minggu, lalu menerima kembali perubahan yang sudah diperiksa dan digabung dengan aman, dengan jejak yang bisa dibaca.

**Gunanya.** Pemilik hanya memutuskan hal yang memang hanya bisa ia putuskan. Sisanya berjalan sendiri: dikerjakan, diuji, direview, dan digabung.

## Kalau tidak dipakai

Status: disepakati pemilik, 8 Desember 2026.

Pemilik bekerja langsung dengan satu sesi Claude. Untuk satu perubahan kecil, itu cukup. Untuk puluhan pekerjaan, muncul lima masalah:

- Konteks hilang saat sesi diringkas atau ditutup.
- Dua pekerjaan saling menimpa di berkas yang sama.
- Tidak ada yang memeriksa hasil terhadap permintaan awal.
- Asumsi yang dibuat agen hilang tanpa jejak.
- Pemilik harus mengingat sendiri apa yang sudah dan belum selesai.

## Kemampuan inti

Sembilan belas kemampuan menunggu audit pemilik, satu per satu. Butir 1–6 dari pemilik; butir 7–19 tambahan pialang dari yang sudah ada di kerjaan2.

| # | Kemampuan | Dari | Status audit |
|---|---|---|---|
| 1 | Pekerjaan dibagi ke banyak subagent, sehingga token sesi mandor hemat dan satu sesi bisa berjalan berjam-jam tanpa membuka sesi baru | Pemilik | Dipertahankan |
| 2 | Setiap ide bisa dicatat dulu dan dikerjakan pada waktu yang tepat; yang tidak relevan lagi dibatalkan | Pemilik | Dipertahankan |
| 3 | Setiap agent bekerja di worktree sendiri | Pemilik | Dipertahankan |
| 4 | Pekerjaan bisa dihentikan dan dilanjutkan kapan saja; yang tertinggal menunggu di in_progress atau review | Pemilik | Dipertahankan |
| 5 | Ada target yang jelas: semua yang di todo adalah yang siap dikerjakan | Pemilik | Dipertahankan |
| 6 | Reviewer independen memeriksa sebelum pekerjaan dinyatakan selesai | Pemilik | Dipertahankan |
| 7 | Antrean tidak menunggu pemilik: worker membangun pilihan yang ia rekomendasikan dan mencatat asumsinya; hanya tiket itu yang tertahan sebelum digabung | Pialang | Disederhanakan |
| 8 | Satu kotak masuk untuk semua yang menunggu pemilik: pertanyaan, asumsi, cek manual, tindak lanjut | Pialang | Disederhanakan |
| 9 | Proses sebanding risiko: lajur light, standard, strict | Pialang | Dipertahankan |
| 10 | Gerbang dipaksa alat saat submit: tes dijalankan pada hasil gabungan dengan main | Pialang | Dipertahankan |
| 11 | Antrean merge: tiket digabung satu per satu, main terbaru dibawa masuk dulu | Pialang | Dipindah ke agenda butir 4 |
| 12 | Peran dijaga alat: agent tidak bisa menjalankan perintah milik pemilik atau mandor | Pialang | Dipertahankan |
| 13 | Keadaan tersimpan di disk: sesi mandor boleh diringkas atau diganti, perintah berikutnya selalu bisa ditanyakan ke papan | Pialang | Digabung ke butir 4 |
| 14 | Planner menyiapkan antrean dari backlog: memecah, mengurutkan, menyiapkan pertanyaan | Pialang | Belum diaudit |
| 15 | Kontrak tiket (Request, Done when) bisa diperiksa orang non-teknis | Pialang | Dipertahankan |
| 16 | Jejak per tiket: siapa mengerjakan apa, keputusan, putusan review | Pialang | Dipertahankan |
| 17 | Pelajaran antartiket dibagikan ke agent berikutnya | Pialang | Disederhanakan |
| 18 | Viewer: papan, agent yang sedang bekerja, dan replay, dibaca di browser | Pialang | Dipindah ke agenda butir 4 |
| 19 | Pertanyaan ke pemilik tertulis, satu per satu, dimulai dari situasi | Pialang | Dipertahankan |

### Hasil audit

| # | Keputusan | Tanggal | Tiket |
|---|---|---|---|
| 1 | Dipertahankan. Dua pemborosan dipangkas: mandor tidak lagi mencatat agen dengan tangan, dan papan tahu bahwa agen masih menunggu tesnya sendiri. Masukan pemilik: perlu satu cara standar yang aman untuk menjalankan tes di latar belakang tanpa macet, dimulai dari kriteria kode tes yang menyebabkan macet dan solusinya. | 8 Des 2026 | 261208091101, 261113211001, 261202135501 |
| 2 | Dipertahankan, dengan pencatatan ide dibuat ringan: judul dan latar belakang berisi kata-kata pemilik; permintaan dan Done when ditulis saat tiket menuju todo. Pialang tidak memperlebar ide pemilik dengan tambahannya sendiri, kecuali yang layak, ditandai sebagai usulan pialang, dan disebut kepada pemilik. | 8 Des 2026 | 261208093001 |
| 3 | Dipertahankan apa adanya; menurut pemilik worktree sudah bekerja cukup baik. Kerja paralel (beberapa tiket bersamaan) dibahas terpisah di agenda butir 4. | 8 Des 2026 | — |
| 4 | Dipertahankan dan digabung dengan butir 13: pekerjaan bisa dihentikan dan dilanjutkan kapan saja karena keadaannya tersimpan di disk, bukan di ingatan sesi. | 8 Des 2026 | — |
| 5 | Dipertahankan apa adanya. Tanggung jawab pemilik di sini: menjawab pertanyaan yang dititipkan planner lewat mandor, yang dicatat di tiket sebelum masuk todo. Semua tiket di todo dianggap pemilik sudah jelas dan siap dikerjakan. | 8 Des 2026 | — |
| 6 | Dipertahankan, dengan satu perubahan: menjalankan ulang tes yang sudah lulus saat submit tidak lagi dihitung sebagai bukti. Aturan lain tetap: membaca tes baru, menjalankan perilaku langsung, sabotase lalu tes (wajib di strict). Ide terkait: video langkah fitur oleh reviewer. | 8 Des 2026 | tiket uji reviewer, 261208134101 |
| 7 | Disederhanakan. Jalur pertanyaan tetap. Asumsi tetap dicatat di tiket tetapi tidak menunggu konfirmasi; asumsi teknis hanya untuk reviewer; asumsi yang menyentuh hal bisnis disampaikan ringkas dalam kata sehari-hari saat tiket masuk main. | 8 Des 2026 | tiket asumsi, 261208132801 |
| 8 | Disederhanakan. Kotak masuk tetap satu. Cek manual hanya untuk butir yang disetujui pemilik saat perencanaan; yang tidak dijawab dalam beberapa hari ditutup sebagai "tidak diperiksa". | 8 Des 2026 | tiket cek manual, 261208134101 |
| 9 | Dipertahankan apa adanya: tiga lajur, tanpa catatan tambahan (reviewer strict sudah wajib menulis apa yang ia sabotase). Ide terkait untuk agenda butir 3: agen tester yang menulis tes dari kontrak tanpa melihat kode. | 8 Des 2026 | tiket agen tester |

Butir 10: dipertahankan apa adanya (pemilik, 8 Desember 2026). Gerbang dengan bukti terkuat: 322 dari 1.477 jalan uji merah saat submit, 6 hasil gabungan rusak tertahan saat masuk main.

Butir 11 (antrean merge) dipindah ke agenda butir 4 bersama kerja paralel.

Butir 12: dipertahankan apa adanya (pemilik, 8 Desember 2026). Pagar peran untuk menangkap kekeliruan agen, bukan mengejar jalan memutar yang disengaja; saran tindak lanjut soal celah `exec` ditolak.

Butir 15: kontrak tiket dipertahankan apa adanya, dengan penyesuaian dari butir 2 (kontrak lengkap ditulis saat menuju todo) dan butir 8 (butir (owner) hanya dengan persetujuan pemilik) (pemilik, 8 Desember 2026).

Butir 16: jejak per tiket (catatan di tiket dan log langkah) dipertahankan apa adanya (pemilik, 8 Desember 2026).

Butir 16b: catatan serah-terima worker dipertahankan; reviewer membacanya sebagai klaim yang harus diuji, bukan bukti (pemilik, 8 Desember 2026).

Butir 17: pelajaran dirawat berdasarkan relevansi lewat audit terpisah dari pengerjaan, ditawarkan mandor saat pelajaran melewati sekitar 400 kata; mandor merekomendasikan per pelajaran, pemilik menyetujui secara keseluruhan; memori Claude proyek ikut diaudit di sesi yang sama (pemilik, 8 Desember 2026).

Catatan untuk repo baru: inti kerjaan2 dirancang netral terhadap Claude (prinsip 7 blueprint), tetapi ada kebocoran: `k2 next` mencetak istilah alat Claude Code (`subagent_type`, `SendMessage`, `run_in_background`), papan membaca nomor sesi dari variabel lingkungan Claude Code, `k2 history` menyarankan `claude --resume`, dan nama model di setelan adalah nama model Claude.

Butir 19: dipertahankan selamanya (pemilik, 8 Desember 2026): "bertanya satu persatu bisa memancing saya untuk fokus dan bertanya lebih detail dibandingkan mode opsi. Ini harus tetap begini selamanya." Penyempurnaan: hanya keputusan bisnis yang ditanyakan (tiket 261208132801).

Kebocoran inti terhadap Claude Code dicatat sebagai tiket "Inti k2 netral terhadap Claude Code".

### Status (agenda butir 2)

Disetujui pemilik, 8 Desember 2026: enam status dipertahankan, tanpa status baru.

| Status | Artinya | Cara masuk |
|---|---|---|
| backlog | Ide yang dicatat: judul, latar belakang dengan kata-kata pemilik, ditambah catatan pialang yang layak dan ditandai | Pialang atau planner; cacat dari tindak lanjut reviewer langsung masuk |
| todo | Jelas, siap, berurutan; kontrak lengkap | Planner, setelah pemilik menyetujui usulannya |
| in_progress | Dikerjakan worker di worktree-nya | Hanya `k2 start` |
| review | Diperiksa reviewer, menunggu pemilik, atau siap masuk main; ditampilkan dengan tiga lampu di kaki kartu | Hanya `k2 submit` |
| done | Sudah masuk main | Hanya `k2 land` |
| cancel | Diputuskan tidak dikerjakan, dengan alasan; disimpan supaya ide yang pernah ditolak tidak muncul lagi tanpa diketahui | Dengan alasan; tiket yang sedang berjalan hanya dengan kata pemilik |

### Pendukung (agenda butir 4)

A4-1, kerja paralel (pemilik, 8 Desember 2026): paralel dipertahankan; dua tiket berjalan bersamaan hanya bila planner mencatat alasan bahwa keduanya tidak saling mengganggu; kunci tes dihapus per proyek begitu tes proyek itu terisolasi (`parallel_tests: true`, mis. Docker dan `K2_SLOT`). Dasar: porsi waktu tiket untuk tes 1–23%, sisanya kerja agen. Pencegah proses menggantung, prioritas tinggi: hook menolak pola yang pasti menggantung, batas waktu wajib di setiap jalan tes, deteksi macet lebih cepat. Board baru menanyakan apakah tes proyek terisolasi.

A4-2, pemeriksaan ulang setelah penggabungan (pemilik, 8 Desember 2026): reviewer hanya dikirim ulang bila worker mengubah sesuatu di luar penyelesaian bentrokan (76 dari 76 pemeriksaan ulang lolos). Pemilik: "saya suka kalau bisa mempercepat proses, meskipun berisiko".

A4-3, galangan 3D (pemilik, 8 Desember 2026): dipisah dari paket utama menjadi semacam plugin yang membaca data viewer yang sama; dikerjakan saat menyusun repo baru. Pemilik: galangan "adalah gimmick saja dan has nothing todo with project at all"; kelak ingin versi lain selain galangan. Bahan yang sudah ada: tema yang pernah ditolak (dapur restoran, pabrik, pertanian) di blueprint, dan mockup bertema barak militer dan HUD futuristik di `docs/mockups/`.

A4-4, viewer (pemilik, 8 Desember 2026): semua tampilan viewer dibangun sebagai kulit di atas satu sumber data yang sama, tanpa kerangka plugin yang rumit; Board ikut terpasang di paket utama; galangan dan tema lain tambahan opsional. Ide terkait: viewer menyala sendiri tanpa dijalankan manual; sesi khusus perbaikan tampilan Board (asumsi, rekomendasi, dan hal lain yang pemilik malas membacanya dalam bentuk sekarang).

A4-5, anggaran kata (pemilik, 8 Desember 2026): dihitung per pembaca, termasuk pelajaran, menggantikan batas total 6.250 (contoh: mandor 2.500 kata, setiap brief agen 1.500 kata). Tiketnya dikerjakan lebih dulu dari kelima belas tiket teks aturan, yang kini menunggunya lewat `blocked_by`.

A4-6, setelan dan field (pemilik, 8 Desember 2026): `labels` dibuang; `strict_paths` ditanyakan saat papan dibuat, bersama pertanyaan isolasi tes; `worktree_teardown` dan `priority` dipertahankan.

Agenda butir 5, nama baru: diturunkan prioritasnya oleh pemilik (8 Desember 2026). Bahan yang sudah ada: kriteria (menjelaskan kegunaan, mudah diucapkan, perintah CLI pendek tanpa bentrok, tersedia di GitHub, npm, dan marketplace plugin); calon `agent-tickets` (perintah `at` bentrok dengan `/usr/bin/at`; alternatif `tix`), `agents-ticket`, `foreman`.

Serah-terima antar sesi mandor (pemilik, 8 Desember 2026): semua yang penting dicatat ke disk saat itu juga (ide ke backlog, pertanyaan tertunda ke tiketnya, saran pialang ke tiket, preferensi pemilik ke memori). Saat pemilik bilang "pindah sesi", mandor memastikan tidak ada yang tertinggal hanya di percakapan dan memberi kalimat pembuka untuk sesi baru. Tanpa penebak persen konteks, tanpa handoff.md.

Pengetahuan urutan (pemilik, 8 Desember 2026): urutan datang dari informasi di dalam tiket backlog itu sendiri, tanpa berkas tambahan. Ketergantungan pasti ditulis di `blocked_by` dan `related`; pengetahuan yang bersifat saran ditulis sebagai catatan pialang bertanda di latar belakang tiket. Catatan ikut pergi saat tiketnya selesai atau dibatalkan. Diterapkan pada 26 tiket backlog hari itu.

Butir 14a (planner memilih dari backlog): sasaran planner ditentukan pemilik lewat pialang, berupa tiket tertentu atau satu tujuan; planner boleh mengusulkan tambahan atau menyatakan keberatan dengan alasan (pemilik, 8 Desember 2026).

Butir 14b (planner mengurutkan): dipertahankan apa adanya (pemilik, 8 Desember 2026): "kita tidak perlu menambah-nambah hal yang memang sejauh ini sudah terbukti berjalan dengan baik."

Agen tester tetap wacana, tidak diimplementasikan langsung. Bila kelak dipakai: ditawarkan per tiket oleh mandor atau planner seperti lajur, bekerja paralel di dalam fase in_progress tanpa kolom baru di papan.

Kemampuan tambahan dari pemilik (8 Desember 2026), belum diaudit:

| # | Kemampuan | Dari | Status audit |
|---|---|---|---|
| 20 | Planner memecah tiket yang terlalu besar (lebih dari 8 butir Done when) per hasil yang bisa dicoba sendiri | Pemilik | Dipertahankan |
| 21 | Tiket baru lahir dari tiket yang sudah selesai: saran tindak lanjut reviewer dijadikan tiket | Pemilik | Disederhanakan |

Butir 20: dipertahankan, dengan aturan fondasi planner dipertajam: potongan yang berbagi berkas tidak dipisah; bagian bersama menjadi tiket fondasi lebih dulu, atau potongannya tetap satu tiket (pemilik, 8 Desember 2026). Contoh asal: nukitu 261207045603.

Butir 21a: saran tindak lanjut dipisah menurut jenis temuan. Cacat langsung menjadi tiket backlog ringkas dengan kalimat asal di latar belakang; saran perbaikan tetap ditawarkan lewat kotak masuk (pemilik, 8 Desember 2026). Butir 21b: hanya reviewer yang menulis saran tindak lanjut; temuan worker di luar tiketnya disalurkan lewat laporannya kepada mandor, lalu dipisah dengan cara yang sama (pemilik, 8 Desember 2026).

Catatan agenda butir 4 (viewer): tampilan uji yang sedang berjalan sudah ada sejak 0.15.0 di tab Control room (lama berjalan, lama sejak keluaran terakhir dengan warna hijau, kuning, merah, dan ekor keluaran). Batasnya: hanya uji dari submit dan merge yang tampil, uji agen lewat `k2 test` tidak; dan Control room tidak lagi menjadi tab pertama sejak 27 November, sementara audit K11 mengusulkan viewer menjadi satu halaman Board.

Viewer tes "seperti defragment cakram" yang diminta pemilik ada di Skeleto, bukan kerjaan2: tiket skeleto 261204091907 "Viewer tes yang berjalan langsung", masuk main 4 Desember 2026. Reporter node:test di skeleto-explorer membuka halaman langsung selama `npm test` berjalan. Pemilik tidak pernah melihatnya karena: cek manualnya belum dijalankan; alamat halamannya hanya tercetak di keluaran tes yang dijalankan agen; dan `npm test` Nukitu tidak memakai reporter itu.

Pemilik (8 Desember 2026): viewer tes ini seharusnya milik kerjaan2, karena pemilik sering merasa proses macet di in_progress tanpa tahu apa yang terjadi dan ingin ikut memantau. kerjaan2 mengambil alih cara kerjanya, dan kelak juga untuk tester (tiket viewer tes).

### Catatan untuk peran planner (agenda butir 3)

Kekhawatiran pemilik (8 Desember 2026) tentang cara planner:

- memilih tiket dari backlog;
- mengurutkan tiket di todo yang siap dikerjakan;
- memutuskan tiket mana yang aman berjalan paralel.

Pemilik juga ingin planner bisa menyatakan keberatan atas sebuah tiket, menolaknya, atau mengusulkan alternatif yang lebih baik.

Jalur keberatan planner dicatat sebagai ide di tiket 261208102901.

### Prinsip peran

Disetujui pemilik, 8 Desember 2026. Setiap agen yang menilai wajib menyuarakan keberatan, dengan alasan dan alternatifnya; pemilik yang memutuskan. Tidak ada agen yang menolak sepihak, kecuali dua hal yang memang tugasnya.

| Peran | Menyuarakan keberatan | Boleh menghentikan atau menolak |
|---|---|---|
| Mandor | Ya, langsung kepada pemilik | Tidak; keputusan di pemilik |
| Planner | Ya, lewat usulannya kepada mandor, diteruskan kepada pemilik | Tidak; paling jauh menyarankan tiket tidak masuk todo |
| Worker | Tidak soal layak tidaknya tiket; hanya bertanya atau mencatat asumsi untuk hal yang ambigu | Ya, berhenti bila pekerjaan tidak mungkin atau melanggar aturan proyek |
| Reviewer | Lewat saran tindak lanjut untuk hal di luar tiket | Ya, menolak hasil kerja |

Model per peran, disetujui pemilik 8 Desember 2026 (tiket 261208104301):

| Peran | Model |
|---|---|
| Mandor | Model sesi pilihan pemilik; usulan pialang Opus |
| Planner | Opus, dikunci |
| Reviewer | Opus, dikunci |
| Worker standard | Sonnet, dicoba sambil diukur tingkat penolakan reviewer (sekarang 15,6%) |
| Worker strict | Opus |
| Worker light | Sonnet (sudah begitu) |

Pelajaran dari nukitu 261207045603 (ditolak tiga kali): pertanyaan worker kepada pemilik sudah ada sebelum penyerahan pertama, tetapi baru dijawab setelah putaran keempat, dengan pilihan yang direkomendasikan worker. Penolakan yang bergantung pada pertanyaan pemilik sebaiknya berhenti sampai pemilik menjawab (tiket 261208104302).

### Interaksi pemilik

1. Ide masuk backlog: pemilik menyampaikan ide.
2. Masuk todo: pemilik menyetujui usulan planner dan menjawab pertanyaannya. Keputusan pertama pemilik.
3. Selama dikerjakan: pertanyaan worker (menahan merge) dan asumsi worker (tidak menahan).
4. Setelah masuk main: cek manual dan saran tindak lanjut.
5. Pengecualian: tiket dihentikan worker, kontrak diubah di tengah jalan, tiket diterima walau ditolak reviewer.

Audit: rata-rata 4,44 hal per tiket menunggu pemilik; 98% asumsi dikonfirmasi; 70% cek manual tidak pernah dijawab. Dibahas di butir 7 dan 8.

Terbuka (butir 8): pemilik bertanya apakah setiap tiket selesai perlu langkah cek yang jelas. Sekarang langkah itu hanya ada untuk butir Done when bertanda (owner).

Catatan terbuka untuk agenda butir 4: menurut pemilik, backlog jarang disentuh lagi karena tidak terlihat dan tidak ada yang mengingatkan.

## Prinsip dan agenda

Prinsip pemilik: skill dibuat se-lite mungkin. Aturan yang berlebihan atau terlalu spesifik dibuang. Setiap kemampuan harus menjawab satu masalah di bagian "Kalau tidak dipakai" atau satu kebutuhan pemilik. Tidak ada agen yang menyenangkan pemilik dengan mengorbankan kebenaran, termasuk mandor: setiap agen boleh dan wajib menyatakan keberatan, menolak, atau mengusulkan alternatif yang lebih baik, dengan alasannya.

Agenda berikutnya:

1. Audit kemampuan inti di atas, satu per satu.
2. Status: backlog, todo, in_progress, review, done, cancel. Arti tiap status, siapa yang memindahkan tiket, dan syaratnya.
3. Peran: mandor, planner, worker, reviewer, pemilik. Tugas dan batas masing-masing.
4. Pendukung: lajur, kotak masuk, worktree dan antrean merge, viewer, dengan angka dari laporan audit pemakaian.
5. Nama baru, setelah butir 1–4 selesai.

Setelah semuanya disepakati, definisi ini ditulis ke blueprint repo lewat tiket.

### Arah: repo baru

Pemilik (8 Desember 2026): hasil audit ini menjadi repo baru, bukan tambalan pada kerjaan2. Bagian yang sudah bekerja baik diambil dari kerjaan2 lalu ditulis ulang lebih optimal, satu per satu. kerjaan2 tetap berjalan dan tidak dirusak selama repo baru dikerjakan.

Calon nama dari pemilik: `agent-tickets`, `agents-ticket`; nama kerja sementara kerjaan3. Dibahas di agenda butir 5.

Urutan (pemilik, 8 Desember 2026): repo baru dikerjakan setelah semua tiket perbaikan kerjaan2 dari audit ini selesai. Tiket-tiket itu dikerjakan di kerjaan2.


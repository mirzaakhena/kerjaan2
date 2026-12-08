---
type: task
priority: high
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 08:19
---

## Background

Pemilik ingin menerbitkan kerjaan2 untuk umum dan mengganti namanya, karena "kerjaan" sulit dibaca orang luar dan tidak menjelaskan kegunaannya. Sebelum itu, pemilik ingin mengaudit kemampuannya: ia khawatir ada aturan atau fitur yang berlebihan atau keliru dan justru menurunkan kinerja. Pemilik (2026-12-08) setuju: audit lebih dulu, ganti nama sesudahnya, supaya yang dibuang tidak ikut diganti namanya dan nama baru mencerminkan inti alat ini.

Bahan audit adalah pemakaian nyata. Di Workspace pemilik ada 13 papan: bot-squad, infinite-coridor, k2-akunting, kerjaan2, mirbot/bot-squad, nukitu, nukitu-2612031930, nukitu-flutter-sumber, nukitu-old3, nukitu-old4, pencatat-keuangan, scenario-explorer-old, dan skeleto. Semuanya ada di /Users/mirza/Workspace. Bersama-sama papan itu memuat sekitar 800 tiket yang sudah masuk main dan sekitar 24.000 catatan langkah.

Hitungan kasar pialang (belum diperiksa per tiket):
- Asumsi: 1.973 tercatat, 1.038 dikonfirmasi pemilik, 42 dibatalkan (sekitar 2%).
- Cek manual: 267 diminta, hanya 80 dijawab.
- Reviewer: 925 putusan, 148 penolakan (sekitar 16%).

Kejadian nyata yang perlu ikut ditimbang:
- Loop tunggu tes yang macet berjam-jam (laporan pialang nukitu).
- `k2 next` menyuruh membangunkan agen yang masih menunggu tesnya sendiri.
- Celah perintah pemilik lewat skrip (tiket 261208074401).
- Anggaran kata yang mengganjal tiket 261202104501.

Blueprint kerjaan2 sendiri dibuka dengan tabel serupa tentang kerjaan lama: apa yang terjadi, angkanya, dan jawabannya.

## Request

Sebuah laporan audit yang, untuk setiap kemampuan kerjaan2, menyebut apa gunanya, berapa biayanya, seberapa sering dipakai di 13 papan itu, apakah pernah mengubah hasil, dan rekomendasinya: dipertahankan, disederhanakan, atau dibuang. Kemampuan di sini mencakup aturan di skill dan peran, perintah `k2`, jenis catatan, lajur, hook, gerbang, dan viewer. Biaya mencakup kata yang dibaca agen, baris kode, dan waktu atau perhatian pemilik per tiket. Laporan ini menjadi bahan keputusan pemilik, satu per satu. Audit sendiri tidak mengubah perilaku apa pun.

## Done when

- [x] Ada laporan audit di folder dokumen repo, dalam bahasa Indonesia, yang bisa dibaca tanpa membuka kode.
- [x] Laporan memuat daftar lengkap kemampuan, masing-masing dengan biaya dan angka pemakaiannya dari 13 papan. Setiap angka menyebut cara menghitungnya, sehingga bisa dihitung ulang.
- [x] Untuk setiap kemampuan ada rekomendasi (pertahankan, sederhanakan, atau buang) dengan alasan dan bukti, termasuk contoh tiket nyata bila ada. Laporan juga menyebut kemampuan yang terbukti berguna, bukan hanya yang bermasalah.
- [x] Kejadian nyata di Background dipetakan ke kemampuan yang menyebabkannya atau gagal mencegahnya.
- [x] Laporan diakhiri daftar keputusan untuk pemilik, diurutkan dari yang paling berdampak. Setiap butir ditulis agar bisa diajukan tanpa membaca kode: situasi, contoh, akibat tiap pilihan, rekomendasi.
- [x] Blueprint mencatat bahwa audit ini ada dan menunjuk ke laporannya. `CLAUDE.md` menyebut laporan itu di daftar bacaan sampai keputusannya selesai.
- [x] Papan lain hanya dibaca, tidak ada yang ditulisi. Seluruh tes lulus.

## Out of scope

Menjalankan rekomendasi audit; itu menjadi tiket-tiket berikutnya setelah pemilik memutuskan. Mengganti nama.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Assumptions
- A1 [unseen] Laporan, skrip hitung, dan keluarannya disimpan di repo ini (docs/audit-kemampuan.md, docs/audit/); laporan memuat jalur folder kerja pemilik dan nama proyek lain beserta isi tiketnya
  Why: Done when meminta angka yang bisa dihitung ulang; skrip yang membaca papan pemilik adalah cara paling langsung
  If wrong: Sebelum kerjaan2 diterbitkan, pindahkan docs/audit/ dan laporan keluar dari repo publik atau ganti jalur dan nama proyek dengan sebutan umum
- A2 [unseen] Dua papan dihitung sebagai salinan (mirbot/bot-squad dari bot-squad, nukitu-flutter-sumber dari nukitu) dan tiketnya dihitung sekali, sehingga angka laporan lebih kecil dari hitungan kasar di tiket
  Why: Keduanya berbagi 48 dan 106 ID tiket dengan jejak yang satu awal dari yang lain; menghitungnya dua kali menggelembungkan semua angka sekitar 20%
  If wrong: Hapus COPY_OF di docs/audit/hitung.mjs dan pakai kolom 'mentah' di tabel bagian 2

## Handoff
Menambah laporan audit docs/audit-kemampuan.md (bahasa Indonesia) yang menilai setiap kemampuan kerjaan2 dari pemakaian di 13 papan, dan skrip baca-saja docs/audit/hitung.mjs yang mencetak setiap angka berlabel di laporan; keluaran yang dipakai disimpan di docs/audit/hasil-2026-12-08.txt. Dua papan salinan, tiket audit ini, dan transkrip sesi audit tidak ikut dihitung. Blueprint mendapat bagian penunjuk di akhir; CLAUDE.md menyebut laporan di daftar bacaan sampai keputusan K1-K14 selesai. Tidak ada perilaku yang berubah. Yang tidak boleh rusak: setiap label di laporan harus tetap ada di keluaran skrip.

## Review
- 2026-12-08 standard, round 1, at 450c476: sent back.
  1: terpenuhi. Laporan berbahasa Indonesia, dibaca utuh; nama berkas hanya rujukan.
  2a: angka salah, labelnya tak menghasilkannya. '6.221 dari 6.250, tersisa 29 [J]' di baris 50, 144, 561, 623 ('29 kata tersisa'), 736. Pada HEAD 450c476 (sudah termasuk 261208074401): 'git archive HEAD skills roles agents | tar -xO | wc -w' -> 6244, tersisa 6; di c709c20 -> 6221. [J] hanya mencetak kata per berkas/blok (jumlah 6.210, baris '@@' tak dihitung), tanpa total. Perbaiki kelima tempat dan tambah baris total di [J] dengan cara hitung uji anggaran tests/k2.test.mjs.
  2b: angka tanpa label dan cara hitung, padahal bagian 2 menyatakan semua angka berlabel: kata pelajaran 1.314-1.565 (baris 143, 353, 564, 624; benar menurut wc -w lessons.md, tapi [I] hanya menghitung baris), versi tak konsisten '1.300 sampai 1.500' (K4, baris 715) dan 'sekitar 1.500' (baris 48); '16 commit' dan '5,4 MB' (V4, K10); '30 dari 84 uji viewer' (grep nama uji saya: 26); '3 tanda jeda di queue.yml' (W5). Beri label skrip atau tulis cara hitungnya.
  2c: sisanya dihitung ulang: node docs/audit/hitung.mjs di salinan (exit 0, 21 detik) sama dengan hasil-2026-12-08.txt kecuali selisih kecil dari tiket ini sendiri; kolom 'mentah' cocok dengan skrip tanpa COPY_OF (799, 926/148, 267).
  3: terpenuhi. Setiap entri P/R/N/G/W/H/V dan tabel perintah/setelan punya rekomendasi berangka; contoh tiket nyata (G1/G2 dicek di keluaran skrip); yang berguna di ringkasan dan K3.
  4: terpenuhi. Bagian 5 memetakan keempat kejadian; angka M-* dicek di keluaran. Angka '29 kata tersisa' di kejadian 4 ikut salah (2a).
  5: tidak terpenuhi. Tiap butir wajib situasi, contoh, akibat tiap pilihan, rekomendasi (juga CLAUDE.md: 'starting from the situation with a real example'). Diperiksa dengan awk atas judul tebal bagian 7: tanpa Contoh: K6, K8, K9, K10, K12, K13, K14; K11 tanpa situasi, contoh, pilihan; K3 tanpa contoh dan pilihan beserta akibatnya. Tambahkan contoh nyata dan pilihan dengan akibatnya di butir-butir itu.
  6: terpenuhi. git diff main...HEAD: bagian akhir blueprint menunjuk laporan; CLAUDE.md menyebutnya di daftar bacaan sampai K1-K14 selesai.
  7: terpenuhi. hitung.mjs tanpa writeFile/appendFile/mkdir/rm/rename/exec/spawn (grep); dijalankan di salinan. Uji penuh lulus pada isi ini menurut brief; tidak dijalankan ulang.
  note: K2 menyandingkan 116 pesan RESUME (bisa berulang untuk agen yang sama) dengan 19 event released (k2 release); sebaiknya hitung agen/tiket unik.
- 2026-12-08 standard, round 2, at 3e9f1d4: passed.
  1: dibawa dari ronde 1; laporan tetap berbahasa Indonesia, perubahan ronde 2 dibaca lewat git diff 450c476..HEAD.
  2: hitung.mjs di salinan HEAD: exit 0, keluaran identik dengan hasil-2026-12-08.txt; [J-total] 6244 tersisa 6 (sama dengan wc -w); semua label laporan ada di keluaran; angka lama 6.221/29/1.300/16 commit/30 dari 84 hilang; kata pelajaran, jeda, galangan, agen RESUME kini berlabel.
  3: dibawa dari ronde 1; rekomendasi tetap di setiap entri, angka diperbarui berlabel.
  4: bagian 5 tetap memetakan keempat kejadian; angka kejadian 2 dan 4 kini berlabel ([M-resumed-agents], [J-total]) dan cocok dengan keluaran skrip.
  5: awk atas bagian 7: K1-K14 masing-masing punya Situasi, Contoh, Pilihan, Rekomendasi; contoh baru dicek: label skeleto 261118104601/02, jejak skeleto 261201204102 (integrate lalu verdict), transkrip pencatat-keuangan agent-a8fd3c81fce14de24.
  6: dibawa; CLAUDE.md dan blueprint tidak berubah sejak 450c476.
  7: hitung.mjs tetap tanpa panggilan tulis/exec (grep); uji penuh lulus pada isi ini (12dc330682) menurut brief, tidak dijalankan ulang.
  note: skrip melewati transkrip yang menyebut docs/audit/hitung.mjs, termasuk sesi utama kerjaan2 yang juga memuat kerja tiket lain (N-main 2330 ke 2323); kecil, tercatat di [M1].

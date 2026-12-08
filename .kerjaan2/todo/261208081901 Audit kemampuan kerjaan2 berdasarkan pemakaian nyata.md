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

- [ ] Ada laporan audit di folder dokumen repo, dalam bahasa Indonesia, yang bisa dibaca tanpa membuka kode.
- [ ] Laporan memuat daftar lengkap kemampuan, masing-masing dengan biaya dan angka pemakaiannya dari 13 papan. Setiap angka menyebut cara menghitungnya, sehingga bisa dihitung ulang.
- [ ] Untuk setiap kemampuan ada rekomendasi (pertahankan, sederhanakan, atau buang) dengan alasan dan bukti, termasuk contoh tiket nyata bila ada. Laporan juga menyebut kemampuan yang terbukti berguna, bukan hanya yang bermasalah.
- [ ] Kejadian nyata di Background dipetakan ke kemampuan yang menyebabkannya atau gagal mencegahnya.
- [ ] Laporan diakhiri daftar keputusan untuk pemilik, diurutkan dari yang paling berdampak. Setiap butir ditulis agar bisa diajukan tanpa membaca kode: situasi, contoh, akibat tiap pilihan, rekomendasi.
- [ ] Blueprint mencatat bahwa audit ini ada dan menunjuk ke laporannya. `CLAUDE.md` menyebut laporan itu di daftar bacaan sampai keputusannya selesai.
- [ ] Papan lain hanya dibaca, tidak ada yang ditulisi. Seluruh tes lulus.

## Out of scope

Menjalankan rekomendasi audit; itu menjadi tiket-tiket berikutnya setelah pemilik memutuskan. Mengganti nama.

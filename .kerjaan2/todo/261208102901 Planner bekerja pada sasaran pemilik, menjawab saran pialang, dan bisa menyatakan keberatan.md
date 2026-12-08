---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: [261208093001, 261208153501]
related: [261208074402, 261208151202]
touches: [roles/planner.md, skills/kerjaan2/SKILL.md, agents/planner.md]
created: 2026-12-08 10:29
---

## Background

Pemilik (2026-12-08), saat mendefinisikan ulang kerjaan2, khawatir tentang cara planner memilih tiket dari backlog, mengurutkan tiket di todo, dan memutuskan tiket mana yang aman berjalan paralel. Pemilik: "Saya juga membayangkan dimana planner bisa memiliki concern untuk mengerjakan suatu tiket, menolak atau memberikan saran alternatif yang lebih baik. Saya tidak ingin semua agent, termasuk kamu sebagai foreman menjadi people pleasure." Lalu: "Kita perlu bangun aturan soal planner untuk menyampaikan jalur keberatan."

Prinsip peran yang disetujui pemilik pada hari yang sama: setiap agen yang menilai wajib menyuarakan keberatan beserta alasan dan alternatifnya, dan pemilik yang memutuskan; tidak ada agen yang menolak sepihak, kecuali worker yang berhenti bila pekerjaan tidak mungkin atau melanggar aturan proyek, dan reviewer yang menolak hasil kerja. Planner menyampaikan keberatannya lewat usulannya kepada pialang, lalu pialang meneruskannya kepada pemilik.

Sekarang peran planner tidak punya jalur keberatan: ia hanya bisa bertanya, mencatat asumsi, atau membiarkan tiket di backlog dengan alasan satu baris.

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Planner bekerja pada sasaran yang ditentukan pemilik lewat pialang, menimbang saran pialang tanpa kehilangan pendiriannya, dan punya jalur tertulis untuk menyatakan keberatan beserta alternatifnya. Pemilik yang memutuskan; planner tidak menolak sepihak. (Tiket ini sekaligus memuat 261208151202 dan 261208074402, yang dibatalkan sebagai digabung: jawaban pemilik Q1, 2026-12-08. Latar belakang keduanya ada di tiket masing-masing di folder cancel.)

## Done when

- [ ] Skill pialang menyatakan: pesan pengiriman planner menyebut sasaran pemilik, berupa tiket tertentu atau satu tujuan; bila permintaan pemilik tidak menyebut keduanya, planner mengusulkan sasaran sebagai baris pertama usulannya, dan pemilik menyetujui atau menggantinya bersama usulan itu (Q2).
- [ ] Peran planner menyatakan: ia hanya menyiapkan tiket dalam sasaran; tiket lain yang menurutnya perlu ikut, atau tiket sasaran yang menurutnya sebaiknya tidak dikerjakan, ia usulkan dengan alasan di laporannya.
- [ ] Skill pialang menyatakan: saran pialang untuk planner (urutan, ukuran tiket, risiko bentrok) ditulis di pesan pengiriman beserta alasan dan buktinya, tidak pernah di isi tiket.
- [ ] Peran planner menyatakan: saran ditimbang tetapi keputusan tetap miliknya, dan laporannya menyebut setiap saran sebagai diikuti atau tidak diikuti beserta alasannya.
- [ ] Peran planner punya jalur keberatan: untuk tiket mana pun ia boleh menyatakan keberatan (tidak layak dikerjakan, ada alternatif lebih baik, sebaiknya dipecah lain) dengan alasan dan alternatifnya; paling jauh ia menyarankan tiket tidak masuk todo, dan tidak pernah memindahkan atau membatalkan tiket karena keberatannya sendiri.
- [ ] Format laporan planner punya tempat untuk jawaban atas saran pialang dan untuk keberatan.
- [ ] Skill pialang menyatakan: keberatan planner, dan saran pialang yang tidak diikuti planner dan berakibat nyata, disampaikan kepada pemilik dengan kedua pendapat, satu per satu seperti pertanyaan lain.
- [ ] Tidak ada perintah `k2` atau jenis catatan baru; teks aturan tetap dalam anggaran kata per pembaca; aturan yang diganti atau dipangkas disebut di tiket. Seluruh tes lulus.

## Out of scope

Bentuk lengkap saran (catatan berstatus di tiket, penahanan antrean, penandaan saran usang); saran dari worker atau reviewer; cara planner mengurutkan (butir 14b, dipertahankan apa adanya).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Gabung tiga tiket planner? 261208151202 (sasaran planner dari Anda), 261208074402 (saran pialang di pesan, dijawab planner) dan 261208102901 (jalur keberatan planner) mengubah dua berkas yang sama dan saling merujuk. A: digabung ke 261208102901 (judul diganti), dua lainnya dibatalkan 'digabung'; satu worker menulis bagian yang utuh, Done when 8 butir. B: tetap tiga tiket berurutan; tiga worker berturut-turut menyunting paragraf yang sama. Rekomendasi A. Bila B, planner memecah kontrak sekarang kembali menjadi tiga dan antrean bertambah dua.
  → A — 261208151202 dan 261208074402 digabung ke 261208102901 (judul diganti); keduanya dibatalkan sebagai 'digabung'. (owner, 2026-12-08)
- Q2 [answered] Sasaran planner ditentukan Anda: tiket tertentu atau satu tujuan. Permintaan hari ini ('minimal 10 tiket di todo') menyebut jumlah saja. Untuk permintaan seperti itu: A: pialang bertanya sasarannya dulu sebelum mengirim planner; sasaran selalu dari Anda, satu pertanyaan tambahan. B: planner mengusulkan sasaran sebagai baris pertama usulannya, Anda menyetujui atau menggantinya bersama usulan itu; tanpa putaran tambahan, planner membaca seluruh backlog. Rekomendasi B: tidak ada yang masuk todo sebelum Anda setuju, dan sasaran konkret lebih mudah dinilai daripada pertanyaan kosong.
  → B — planner mengusulkan sasaran sebagai baris pertama usulannya; pemilik menyetujui atau menggantinya bersama usulan itu. (owner, 2026-12-08)

## Decisions
- Lane standard: mengubah cara planner dan pialang berbagi keputusan dengan pemilik; reviewer memeriksa tidak ada aturan yang bertentangan.
- Berjalan satu per satu dengan tiket teks aturan lain lewat blocked_by: hampir semuanya mengubah skill pialang, yang saat perencanaan tinggal 179 kata dari 2.500 (2.321 terpakai); dua tiket yang berjalan bersamaan masing-masing akan mengira ruang itu miliknya. Rantai: 261208135601, 261208132801, 261208140601, 261208155401, 261208093001, 261208102901, 261127131301, 261208162001. Menunggu 261208093001 (keduanya mengubah langkah pertama planner: melengkapi kontrak dan mengajukannya) dan 261208153501 yang sedang berjalan (paragraf fondasi di berkas yang sama, sisa anggaran planner 256 kata).

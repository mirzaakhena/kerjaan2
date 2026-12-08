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

- [x] Skill pialang menyatakan: pesan pengiriman planner menyebut sasaran pemilik, berupa tiket tertentu atau satu tujuan; bila permintaan pemilik tidak menyebut keduanya, planner mengusulkan sasaran sebagai baris pertama usulannya, dan pemilik menyetujui atau menggantinya bersama usulan itu (Q2).
- [x] Peran planner menyatakan: ia hanya menyiapkan tiket dalam sasaran; tiket lain yang menurutnya perlu ikut, atau tiket sasaran yang menurutnya sebaiknya tidak dikerjakan, ia usulkan dengan alasan di laporannya.
- [x] Skill pialang menyatakan: saran pialang untuk planner (urutan, ukuran tiket, risiko bentrok) ditulis di pesan pengiriman beserta alasan dan buktinya, tidak pernah di isi tiket.
- [x] Peran planner menyatakan: saran ditimbang tetapi keputusan tetap miliknya, dan laporannya menyebut setiap saran sebagai diikuti atau tidak diikuti beserta alasannya.
- [x] Peran planner punya jalur keberatan: untuk tiket mana pun ia boleh menyatakan keberatan (tidak layak dikerjakan, ada alternatif lebih baik, sebaiknya dipecah lain) dengan alasan dan alternatifnya; paling jauh ia menyarankan tiket tidak masuk todo, dan tidak pernah memindahkan atau membatalkan tiket karena keberatannya sendiri.
- [x] Format laporan planner punya tempat untuk jawaban atas saran pialang dan untuk keberatan.
- [x] Skill pialang menyatakan: keberatan planner, dan saran pialang yang tidak diikuti planner dan berakibat nyata, disampaikan kepada pemilik dengan kedua pendapat, satu per satu seperti pertanyaan lain.
- [x] Tidak ada perintah `k2` atau jenis catatan baru; teks aturan tetap dalam anggaran kata per pembaca; aturan yang diganti atau dipangkas disebut di tiket. Seluruh tes lulus.

## Out of scope

Bentuk lengkap saran (catatan berstatus di tiket, penahanan antrean, penandaan saran usang); saran dari worker atau reviewer; cara planner mengurutkan (butir 14b, dipertahankan apa adanya).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Gabung tiga tiket planner? 261208151202 (sasaran planner dari Anda), 261208074402 (saran pialang di pesan, dijawab planner) dan 261208102901 (jalur keberatan planner) mengubah dua berkas yang sama dan saling merujuk. A: digabung ke 261208102901 (judul diganti), dua lainnya dibatalkan 'digabung'; satu worker menulis bagian yang utuh, Done when 8 butir. B: tetap tiga tiket berurutan; tiga worker berturut-turut menyunting paragraf yang sama. Rekomendasi A. Bila B, planner memecah kontrak sekarang kembali menjadi tiga dan antrean bertambah dua.
  → A — 261208151202 dan 261208074402 digabung ke 261208102901 (judul diganti); keduanya dibatalkan sebagai 'digabung'. (owner, 2026-12-08)
- Q2 [answered] Sasaran planner ditentukan Anda: tiket tertentu atau satu tujuan. Permintaan hari ini ('minimal 10 tiket di todo') menyebut jumlah saja. Untuk permintaan seperti itu: A: pialang bertanya sasarannya dulu sebelum mengirim planner; sasaran selalu dari Anda, satu pertanyaan tambahan. B: planner mengusulkan sasaran sebagai baris pertama usulannya, Anda menyetujui atau menggantinya bersama usulan itu; tanpa putaran tambahan, planner membaca seluruh backlog. Rekomendasi B: tidak ada yang masuk todo sebelum Anda setuju, dan sasaran konkret lebih mudah dinilai daripada pertanyaan kosong.
  → B — planner mengusulkan sasaran sebagai baris pertama usulannya; pemilik menyetujui atau menggantinya bersama usulan itu. (owner, 2026-12-08)

## Assumptions
- A1 [unseen] Saran pialang untuk planner pada satu putaran (urutan, ukuran, risiko bentrok) hanya di pesan pengiriman; catatan pengetahuan urutan bertanda di latar belakang tiket (blueprint, 8 Desember) tidak disentuh dan tetap berlaku
  Why: Done when 3 melarang saran di isi tiket, sedangkan bentuk lengkap saran berstatus di tiket di luar cakupan; dua aturan itu dibaca sebagai hal berbeda
  If wrong: Bila catatan bertanda di latar belakang juga harus dilarang, tambahkan satu kalimat di skill pialang bagian tiket

## Decisions
- Lane standard: mengubah cara planner dan pialang berbagi keputusan dengan pemilik; reviewer memeriksa tidak ada aturan yang bertentangan.
- Berjalan satu per satu dengan tiket teks aturan lain lewat blocked_by: hampir semuanya mengubah skill pialang, yang saat perencanaan tinggal 179 kata dari 2.500 (2.321 terpakai); dua tiket yang berjalan bersamaan masing-masing akan mengira ruang itu miliknya. Rantai: 261208135601, 261208132801, 261208140601, 261208155401, 261208093001, 261208102901, 261127131301, 261208162001. Menunggu 261208093001 (keduanya mengubah langkah pertama planner: melengkapi kontrak dan mengajukannya) dan 261208153501 yang sedang berjalan (paragraf fondasi di berkas yang sama, sisa anggaran planner 256 kata).
- Ruang anggaran dibuat dengan memadatkan kalimat, bukan membuang aturan. Dipadatkan di skill pialang: paragraf pengisian antrean (frasa 'not yours' dan 'todo is a waiting room' digantikan alasan dalam kurung), paragraf penolakan perintah di dalam agen, butir 'done berarti sudah masuk main', dan anak kalimat alamat viewer di Starting a board. Di peran planner: butir membaca sistem, ide tipis, terlalu besar, kriteria dulu jalur kemudian, pembuka Dependencies, kalimat tiket berjalan, celah ditutup sekarang, penjelasan --business/--technical, dan butir (owner). Tidak ada aturan yang dihapus.

## Handoff
Planner kini bekerja pada sasaran pemilik: pialang menulis 'Target:' di pesan pengiriman (tiket atau satu tujuan; bila tidak ada, planner mengusulkannya di baris Target laporan). Saran pialang (urutan, ukuran, risiko bentrok) hanya di pesan pengiriman, dijawab planner per butir di baris Advice. Planner punya bagian Objections: menyatakan keberatan dengan alasan dan alternatif, paling jauh menyarankan tiket tidak masuk todo. Pialang meneruskan keberatan dan saran yang ditolak dengan kedua pendapat, satu per satu. Anggaran kata pialang tepat 2.500 (penuh) dan planner 1.497 dari 1.500: tiket teks berikutnya harus memangkas dulu. Beberapa kalimat dipadatkan tanpa membuang aturan; tes baru menjaga frasa kunci.

## Review
- 2026-12-09 standard, round 1, at 3dfa0dc: passed.
  1: SKILL.md memuat 'Target: <the tickets or one goal they named; or none, propose one>' di pesan pengiriman; brief planner tercetak (repo uji): tanpa sasaran planner mengusulkannya di baris Target, pemilik menyetujui/menggantinya bersama usulan; tes baru lulus
  2: brief planner tercetak: 'Prepare only the target's tickets; propose ... any other that must come along and any target ticket that should not be worked'; kandidat langkah 1 dibatasi ke tiket sasaran
  3: SKILL.md: 'Your advice (order, size, clash risk) goes in that message with reason and evidence, never into a ticket'; dijaga tes baru
  4: brief planner tercetak: 'Weigh it; the decision stays yours. Your report says of each piece: followed or not, and why' plus baris laporan Advice
  5: brief planner tercetak bagian Objections (tidak layak, alternatif, dipecah lain; alasan dan alternatif); 'at most you advise that it stays out of todo; never move, hold back or cancel a ticket on your own objection'
  6: format laporan di brief planner tercetak punya baris Target, Advice, Objections; tes baru memeriksanya di blok laporan
  7: SKILL.md: 'Its objections, and advice it did not follow that changes something real, go to the owner with both views, one at a time like any question'
  8: diff hanya roles/planner.md, SKILL.md, tes: tak ada perintah/catatan baru; wc ulang: pialang 2.500/2.500, planner 1.497/1.500; tes anggaran per pembaca lulus (dijalankan per nama); pemadatan disebut di keputusan; suite penuh lulus di gerbang 63f4cf4e93
  note: anggaran pialang penuh, tiket teks berikutnya harus memangkas dulu. Pemadatan membuang 'nothing moved' (CHANGED) dan 'marked as passed' di SKILL.md; kecil, bukan pemblokir. Persetujuan sasaran eksplisit hanya di peran planner. Tes baru hanya cocokkan frasa. Repo tak punya skrip/CI lain.

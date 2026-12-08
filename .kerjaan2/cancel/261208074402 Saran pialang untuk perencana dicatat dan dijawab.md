---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: [261208180501]
related: [261208102901, 261208151202, 261208153501]
touches: []
created: 2026-12-08 07:44
---

## Background

Perencana menyiapkan antrean dari backlog: memecah tiket, menentukan urutan, menilai tiket mana yang bisa jalan bersamaan. Pialang tidak ikut memutuskan itu. Padahal pialang sering tahu hal yang tidak tertulis di papan, karena ia ikut percakapan dengan pemilik dan membaca laporan semua pekerja dan reviewer: skrip tes yang lambat, dua tiket yang pernah bentrok, prioritas yang disebut pemilik.

Pemilik (2026-12-08, lewat pialang proyek nukitu): "terkadang foreman jauh lebih tahu daripada planner untuk persoalan urutan dan sebagainya. Pengetahuan ini hanya sebagai saran saja ... supaya hal ini bisa dibakukan". Pemilik juga khawatir perencana menjadi tidak punya pendirian. Contoh di nukitu: pialang mengusulkan irisan percobaan "ganti kata sandi", perencana memilih "rekening bank", dan pilihan perencana ternyata lebih baik.

Di nukitu, pialang sempat menulis saran di bagian Background tiket. Di sana saran itu terbaca seperti fakta, dan tetap tertinggal setelah alasannya tidak berlaku lagi.

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

## Request

Pialang bisa memberi saran kepada perencana, beserta alasan dan buktinya, di pesan saat ia mengirim perencana. Perencana tetap memutuskan sendiri setelah memeriksa papan dan kode, dan menjawab setiap saran di usulannya: diikuti, atau tidak diikuti beserta alasannya. Usulan itu disampaikan ke pemilik seperti biasa, sehingga bila keduanya berbeda dan akibatnya nyata, pemilik memutuskan dengan kedua pendapat di depannya. Saran tidak ditulis di isi tiket, supaya tidak basi dan tidak terbaca sebagai fakta oleh pekerja.

Bentuk ini dipilih pemilik (2026-12-08): "Bentuk ringan OK, sesuai usulanmu." Bentuk lengkap yang diusulkan pialang nukitu (saran sebagai catatan berstatus di tiket, penahanan antrean selama saran terbuka, penandaan saran usang) ditunda sampai bentuk ringan terbukti kurang.

## Done when

- [ ] Skill pialang menyatakan: saran untuk perencana (urutan, ukuran tiket, risiko bentrok) ditulis di pesan pengiriman perencana beserta alasan dan buktinya, tidak pernah di isi tiket.
- [ ] Peran perencana menyatakan: saran ditimbang tetapi keputusan tetap miliknya; usulannya menyebut setiap saran sebagai diikuti atau tidak diikuti beserta alasannya.
- [ ] Skill pialang menyatakan bahwa saran yang tidak diikuti dan berakibat nyata disampaikan ke pemilik bersama usulan perencana, dengan kedua pendapat.
- [ ] Tidak ada perintah `k2` atau jenis catatan baru; teks aturan tetap dalam anggaran kata, dan aturan yang dipangkas untuk memberi ruang disebut di tiket.
- [ ] Seluruh tes lulus.

## Out of scope

Saran dari pekerja atau reviewer; bentuk lengkap (catatan berstatus, penahanan antrean, penandaan usang).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- 2026-12-08 moved to cancel: Digabung ke 261208102901 (jawaban pemilik Q1, 2026-12-08)

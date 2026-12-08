---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 07:44
---

## Background

Perencana menyiapkan antrean dari backlog: memecah tiket, menentukan urutan, menilai tiket mana yang bisa jalan bersamaan. Pialang tidak ikut memutuskan itu. Padahal pialang sering tahu hal yang tidak tertulis di papan, karena ia ikut percakapan dengan pemilik dan membaca laporan semua pekerja dan reviewer: skrip tes yang lambat, dua tiket yang pernah bentrok, prioritas yang disebut pemilik.

Pemilik (2026-12-08, lewat pialang proyek nukitu): "terkadang foreman jauh lebih tahu daripada planner untuk persoalan urutan dan sebagainya. Pengetahuan ini hanya sebagai saran saja ... supaya hal ini bisa dibakukan". Pemilik juga khawatir perencana menjadi tidak punya pendirian. Contoh di nukitu: pialang mengusulkan irisan percobaan "ganti kata sandi", perencana memilih "rekening bank", dan pilihan perencana ternyata lebih baik.

Di nukitu, pialang sempat menulis saran di bagian Background tiket. Di sana saran itu terbaca seperti fakta, dan tetap tertinggal setelah alasannya tidak berlaku lagi.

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

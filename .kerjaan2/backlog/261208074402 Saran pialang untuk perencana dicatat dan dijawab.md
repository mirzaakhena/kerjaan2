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

Pialang bisa memberi saran kepada perencana, beserta alasan dan buktinya. Perencana tetap memutuskan sendiri setelah memeriksa papan dan kode. Setiap saran dijawab: diikuti, atau ditolak dengan alasan. Bila keduanya tetap berbeda dan akibatnya nyata, pemilik yang memutuskan dengan kedua pendapat di depannya. Saran disimpan sebagai catatan berstatus di bagian catatan tiket, bukan di isi tiket, supaya tidak basi dan tidak terbaca sebagai fakta oleh pekerja.

## Done when

- [ ] Pialang bisa mencatat saran pada sebuah tiket, dengan siapa, kapan, dan dasarnya; saran hanya untuk hal yang berdampak (urutan, ukuran tiket, risiko bentrok).
- [ ] Saran punya status terbuka, diikuti, ditolak (dengan alasan), atau usang, dan tersimpan di catatan tiket, bukan di Background atau Request.
- [ ] Tiket tidak bisa masuk antrean selama masih ada saran terbuka padanya.
- [ ] Saran yang dasarnya tiket lain ditandai perlu ditinjau ulang saat tiket itu selesai atau dibatalkan.
- [ ] Saran yang ditolak atau usang tetap ada di riwayat tetapi tidak ditampilkan kepada pekerja sebagai petunjuk.
- [ ] Peran perencana menyatakan: saran ditimbang tetapi keputusan tetap miliknya; saran yang tidak diikuti disebut beserta alasannya; perbedaan yang berakibat nyata dibawa ke pemilik. Skill pialang menyatakan cara memberi saran; tetap dalam anggaran kata.
- [ ] Ada tes otomatis untuk pencatatan, status, dan penahanan antrean; seluruh tes lulus.

## Out of scope

Saran dari pekerja atau reviewer; mereka sudah punya asumsi, pertanyaan, dan tindak lanjut.

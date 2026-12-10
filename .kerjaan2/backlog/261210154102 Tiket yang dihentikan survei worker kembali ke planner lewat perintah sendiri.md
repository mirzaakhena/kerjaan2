---
type: feature
priority: medium
lane: standard
blocked_by: []
related: [261210101301]
touches: []
created: 2026-12-10 15:41
---

## Background

Lahir dari pemecahan tiket 261210101301 oleh planner (10 Desember 2026),
sebagai lanjutan yang ditunda sesuai arah pemilik di 261210125601 (jalur
utama dulu, kasus lebih dalam belakangan).

Tiket 261210101301 membuat worker menyurvei dulu dan, bila urutan tiket
salah (URUTAN) atau dua butir Done when bertentangan (BERTENTANGAN), berhenti
tanpa kode dengan laporan STOPPED; tiketnya lalu menunggu pemilik lewat jalur
"berhenti" yang sudah ada. Usulan asli dari sesi Nukitu
(`/Users/mirza/Workspace/nukitu-lab/_lab/usulan-kerjaan2.md`, bagian 1)
meminta lebih: perintah baru untuk worker, misalnya
`k2 flag <id> --order "<apa yang harus lebih dulu + bukti>"` dan
`k2 flag <id> --conflict "<butir yang bertentangan + bukti>"`, yang
memindahkan tiket kembali ke antrean dengan status menunggu planner dan
muncul di kotak masuk mandor, sehingga planner (bukan hanya pemilik) bisa
memasang `blocked_by`, memecah, atau menyusun ulang. Sekarang planner tidak
boleh mengubah tiket yang ada di in_progress.

Berhasil kalau: tiket yang dihentikan survei worker sampai ke planner dengan
alasan dan buktinya, dan planner bisa menyusun ulang tanpa mandor memindahkan
tiket dengan tangan.

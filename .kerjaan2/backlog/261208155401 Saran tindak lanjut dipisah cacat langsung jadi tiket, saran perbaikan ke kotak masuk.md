---
type: task
priority: medium
lane: standard
labels: []
blocked_by: [261208180501]
related: [261208140601]
touches: []
created: 2026-12-08 15:54
---

## Background

Sekarang saran tindak lanjut reviewer masuk kotak masuk pemilik, lalu pemilik memutuskan dijadikan tiket atau ditolak. Di 13 papan: 255 saran, 183 menjadi tiket (72%), 17 ditolak, 55 masih menunggu (`docs/audit-kemampuan.md`, N8). Tidak ada tingkat prioritas; tanda asal hanya `related` di tiket baru dan "F1 → <tiket baru>" di tiket asal.

Pemilik (2026-12-08): "apakah ada prioritas level dalam saran tindak lanjut ini? Maksudku, untuk yang prioritasnya tinggi itu bisa langsung jadi tiket, dan tiket yang dibuat itu juga sebaiknya diberikan 'tanda', bahwasanya tiket ini lahir dari tindak lanjut tiket nomor sekian. Untuk tiket yang prioritasnya rendah, sebaiknya tetap ditawarkan saja, biarkan saja masuk ke inbox."

Usulan pialang yang disetujui pemilik ("P21a -> saya setuju"): pemisahnya jenis temuan, bukan prioritas. Cacat (bug, data salah hitung, celah keamanan, tes yang tidak menjaga apa-apa) langsung menjadi tiket backlog bentuk ringkas, dengan kata-kata reviewer dan satu kalimat asal di latar belakang ("Lahir dari tindak lanjut F<n> tiket <id>"), tanpa field baru. Saran perbaikan (tidak rusak, bisa lebih baik) tetap ditawarkan lewat kotak masuk. Tiket dari cacat tetap bisa dibatalkan seperti ide lain di backlog.

Keputusan terkait (pemilik, 2026-12-08, "P21b -> a"): hanya reviewer yang menulis saran tindak lanjut. Temuan worker di luar tiketnya (6 percobaan `k2 followup` oleh worker di 665 tiket, semua ditolak) ditulis di laporannya, lalu pialang memprosesnya dengan pemisahan yang sama: cacat menjadi tiket backlog bertanda asal, saran perbaikan ditawarkan lewat kotak masuk. Alasan: peran worker tetap sempit (pelaksana, bukan penilai), dan worker tidak bisa memindahkan sisa pekerjaannya sendiri ke tiket lain tanpa keputusan pemilik.

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

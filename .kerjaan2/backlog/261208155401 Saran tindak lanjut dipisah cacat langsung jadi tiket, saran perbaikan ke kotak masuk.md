---
type: task
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 15:54
---

## Background

Sekarang saran tindak lanjut reviewer masuk kotak masuk pemilik, lalu pemilik memutuskan dijadikan tiket atau ditolak. Di 13 papan: 255 saran, 183 menjadi tiket (72%), 17 ditolak, 55 masih menunggu (`docs/audit-kemampuan.md`, N8). Tidak ada tingkat prioritas; tanda asal hanya `related` di tiket baru dan "F1 → <tiket baru>" di tiket asal.

Pemilik (2026-12-08): "apakah ada prioritas level dalam saran tindak lanjut ini? Maksudku, untuk yang prioritasnya tinggi itu bisa langsung jadi tiket, dan tiket yang dibuat itu juga sebaiknya diberikan 'tanda', bahwasanya tiket ini lahir dari tindak lanjut tiket nomor sekian. Untuk tiket yang prioritasnya rendah, sebaiknya tetap ditawarkan saja, biarkan saja masuk ke inbox."

Usulan pialang yang disetujui pemilik ("P21a -> saya setuju"): pemisahnya jenis temuan, bukan prioritas. Cacat (bug, data salah hitung, celah keamanan, tes yang tidak menjaga apa-apa) langsung menjadi tiket backlog bentuk ringkas, dengan kata-kata reviewer dan satu kalimat asal di latar belakang ("Lahir dari tindak lanjut F<n> tiket <id>"), tanpa field baru. Saran perbaikan (tidak rusak, bisa lebih baik) tetap ditawarkan lewat kotak masuk. Tiket dari cacat tetap bisa dibatalkan seperti ide lain di backlog.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

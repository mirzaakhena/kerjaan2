---
type: task
priority: high
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 18:05
---

## Background

Tes anggaran menjumlahkan semua teks di `skills/kerjaan2/`, `roles/`, dan `agents/`: 6.244 dari 6.250 (`docs/audit-kemampuan.md`, K5). Tidak ada agen yang membaca semuanya: dalam satu langkah worker membaca 788 kata, reviewer 806, planner 1.046, mandor 2.312, ditambah pelajaran untuk worker dan planner yang tidak terhitung. Tiket 261202104501 harus menunggu pemilik menaikkan anggaran karena 223 kata contoh untuk mandor yang tidak pernah dibaca worker, dan lima belas tiket backlog akan mengubah teks aturan dengan sisa 6 kata.

Keputusan pemilik (2026-12-08, "A4-5 -> Setuju."): anggaran dihitung per pembaca, termasuk pelajaran, menggantikan batas total 6.250; contoh angka dari pialang: mandor 2.500 kata, setiap brief agen 1.500 kata. Yang dijaga adalah beban baca satu agen dalam satu langkah; total berkas boleh bertambah. Tes anggaran diganti; `CLAUDE.md` dan blueprint mencatat batas baru sebagai keputusan pemilik.

Catatan pialang (urutan, 2026-12-08): kerjakan lebih dulu dari kelima belas tiket kelompok teks aturan; tiket-tiket itu diberi `blocked_by` ke tiket ini.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

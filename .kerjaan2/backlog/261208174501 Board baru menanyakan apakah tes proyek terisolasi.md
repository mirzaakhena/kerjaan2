---
type: task
priority: medium
lane: light
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 17:45
---

## Background

`parallel_tests` bernilai `false` di ketiga belas papan pemilik (`docs/audit-kemampuan.md` [I]): nilai bawaan saat `k2 init`, tidak pernah ditanyakan atau ditinjau. Akibatnya semua tes antre satu kunci, walau sebagian proyek mungkin sudah bisa menjalankan tes bersamaan (dugaan pialang: k2-akunting dengan tes 2 detik dan skeleto 16 detik; nukitu butuh isolasi port dan database per worktree lewat `K2_SLOT` atau Docker).

Pemilik (2026-12-08): "Jujur, mengetahui soal fakta bahwasanya selama ini `parallel_tests` masih false adalah sungguh-sungguh mengecewakan tapi sekaligus menjadi harapan bagi saya." Usulan pialang yang disetujui pemilik bersama A4-1: saat papan dibuat, `k2` menanyakan apakah tes proyek terisolasi, bukan diam-diam mengisi `false`. Catatan pialang: `worktree_teardown` (kosong di 13 papan; audit K12 mengusulkan dibuang) justru dibutuhkan untuk mematikan container per worktree; sebaiknya tidak dibuang. Mengubah setelan papan proyek lain dilakukan dari sesi proyek masing-masing.

Keputusan terkait (pemilik, 2026-12-08, "A4-6", audit K12): field `labels` dibuang (diisi di 180 tiket, tidak dibaca kode mana pun; tiket lama yang memuatnya tetap terbaca); `strict_paths` (kosong di 13 papan) ditanyakan sekali saat papan dibuat bersama pertanyaan isolasi tes; `worktree_teardown` dan `priority` dipertahankan.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

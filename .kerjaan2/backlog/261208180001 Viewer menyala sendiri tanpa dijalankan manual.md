---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 18:00
---

## Background

Pemilik (2026-12-08): "board itu harus saya jalankan secara manual disatu terminal. Sejauh ini sih tidak ada masalah, cuman ya kurang praktis saja."

Catatan pialang (usulan, belum diputuskan): satu server `k2 view` sudah melayani semua papan di folder induk repo, jadi cukup satu yang menyala per mesin. Kemungkinan: hook awal sesi memastikan viewer sudah menyala (bila belum, menyalakannya di latar belakang) dan memberi tahu alamatnya; yang perlu dijaga: tidak menyalakan dua kali, port yang sudah dipakai, dan proses yang tertinggal. Viewer hanya membaca dan hanya menjawab di 127.0.0.1.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

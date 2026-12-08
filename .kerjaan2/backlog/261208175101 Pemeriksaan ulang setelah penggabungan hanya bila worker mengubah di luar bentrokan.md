---
type: task
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 17:51
---

## Background

Audit (`docs/audit-kemampuan.md`, K6): tiket yang sudah lolos lalu disalip tiket lain dikirim lagi ke worker untuk membawa main masuk, lalu ke reviewer untuk memeriksa penggabungan itu. 76 pemeriksaan semacam itu, 76 lolos. Contoh: skeleto 261201204102, worker menyelesaikan bentrokan dalam 39 detik, tes penuh lulus pada keadaan tergabung, reviewer meloloskan 20 detik kemudian dengan uji yang sama ("all 28 pass after merge").

Keputusan pemilik (2026-12-08, "A4-2"): reviewer hanya dikirim ulang setelah penggabungan bila worker mengubah sesuatu di luar penyelesaian bentrokan; bila hanya bentrokan yang diselesaikan dan tes lulus pada keadaan tergabung, tiket langsung masuk main. Ini mengubah keputusan 0.10.0 di blueprint ("apa pun yang diubah pengerja saat membawa main masuk dilihat peninjau"). Pemilik: "Saya setuju -> b. Dan ini justru bagus (saya suka kalau bisa mempercepat proses, meskipun berisiko)".

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

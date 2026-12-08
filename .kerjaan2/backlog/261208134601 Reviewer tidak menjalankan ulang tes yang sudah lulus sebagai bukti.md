---
type: task
priority: medium
lane: light
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 13:46
---

## Background

Sekarang aturan reviewer lajur standard berbunyi "Prove each criterion by running something: a test by name, the project's CLI, a request against a server you start and stop." Akibatnya reviewer sering menjalankan ulang tes yang sudah lulus saat `k2 submit` (mis. reviewer tiket 261202100301: "re-ran three related tests"), padahal `k2 submit` sendiri sudah menjalankan seluruh tes pada isi kode yang persis sama dan mencatatnya. Setiap jalan ulang juga ikut mengantre giliran tes.

Pemilik (2026-12-08): "reviewer JANGAN menjalankan tes diawal, reviewer hanya boleh menjalankan tes jika dia sempat melakukan percobaan sabotase terhadap kode dan sebagainya yang memang ada unsur perubahannya." Setelah dibandingkan dengan aturan yang berlaku, pemilik menyetujui satu perubahan: menjalankan ulang tes yang sudah lulus tidak lagi dihitung sebagai bukti. Yang lain tetap seperti sekarang: reviewer membaca tes baru untuk mencari pengecekan yang tidak mungkin gagal; menjalankan perilaku langsung (perintah, server, layar); sabotase lalu menjalankan tes wajib di strict, dan di standard boleh bila tes adalah satu-satunya bukti sebuah butir. Pemilik: "Setuju!"

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

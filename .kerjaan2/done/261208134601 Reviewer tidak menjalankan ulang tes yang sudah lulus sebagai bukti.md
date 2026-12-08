---
type: task
priority: medium
lane: light
labels: []
blocked_by: [261208180501, 261113211001]
related: []
touches: [roles/reviewer.md, tests/k2.test.mjs]
created: 2026-12-08 13:46
---

## Background

Sekarang aturan reviewer lajur standard berbunyi "Prove each criterion by running something: a test by name, the project's CLI, a request against a server you start and stop." Akibatnya reviewer sering menjalankan ulang tes yang sudah lulus saat `k2 submit` (mis. reviewer tiket 261202100301: "re-ran three related tests"), padahal `k2 submit` sendiri sudah menjalankan seluruh tes pada isi kode yang persis sama dan mencatatnya. Setiap jalan ulang juga ikut mengantre giliran tes.

Pemilik (2026-12-08): "reviewer JANGAN menjalankan tes diawal, reviewer hanya boleh menjalankan tes jika dia sempat melakukan percobaan sabotase terhadap kode dan sebagainya yang memang ada unsur perubahannya." Setelah dibandingkan dengan aturan yang berlaku, pemilik menyetujui satu perubahan: menjalankan ulang tes yang sudah lulus tidak lagi dihitung sebagai bukti. Yang lain tetap seperti sekarang: reviewer membaca tes baru untuk mencari pengecekan yang tidak mungkin gagal; menjalankan perilaku langsung (perintah, server, layar); sabotase lalu menjalankan tes wajib di strict, dan di standard boleh bila tes adalah satu-satunya bukti sebuah butir. Pemilik: "Setuju!"

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Reviewer tidak lagi menjalankan ulang tes yang sudah lulus saat `k2 submit` pada isi kode yang sama, dan jalan ulang seperti itu tidak dihitung sebagai bukti. Yang lain tetap: membaca tes baru untuk mencari pengecekan yang tidak mungkin gagal; menjalankan perilaku langsung (perintah, server, layar); sabotase lalu menjalankan tes wajib di strict, dan di standard boleh bila tes adalah satu-satunya bukti sebuah butir.

## Done when

- [x] Peran reviewer menyatakan: tes yang sudah lulus di `k2 submit` pada isi yang sama tidak dijalankan ulang dan tidak dihitung sebagai bukti; kalimat standard "a test by name" diganti, dan aturan yang diganti disebut di tiket.
- [x] Bila brief menyebut tidak ada jalan lulus pada isi yang ditinjau, reviewer tetap menjalankan tesnya sendiri seperti sekarang.
- [x] Sabotase lalu menjalankan tes tetap wajib di lajur strict, dan di standard boleh bila tes satu-satunya bukti sebuah butir.
- [x] Ada uji otomatis yang memeriksa teks peran reviewer memuat aturan ini; teks tetap dalam batas per pembaca dari tiket 261208180501; seluruh tes lulus.

## Out of scope

Cara `k2 submit` menjalankan tes; jalan tes reviewer yang bukan tes yang sudah lulus (skrip proyek, server, layar).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane light: satu kalimat aturan reviewer dan uji teksnya
- Menunggu 261208180501 (ruang kata) dan 261113211001 (rantai tiket teks aturan, tidak berjalan bersamaan)

## Handoff
Blok lane:standard di roles/reviewer.md: tes yang sudah lulus di k2 submit pada isi sama tidak dijalankan ulang dan bukan bukti (brief tetap menyuruh menjalankan bila tak ada jalan lulus); sabotase lalu tes hanya bila tes satu-satunya bukti sebuah butir; strict tidak berubah. Uji teks baru di akhir tests/k2.test.mjs. Jangan ubah kalimat itu tanpa memperbarui uji.

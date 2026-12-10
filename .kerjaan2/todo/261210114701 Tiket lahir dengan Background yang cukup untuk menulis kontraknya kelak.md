---
type: feature
priority: high
lane: standard
blocked_by: []
related: []
touches: [skills/kerjaan2/SKILL.md, roles/worker.md, roles/reviewer.md, roles/planner.md, core/cmd-record.mjs, tests/k2.test.mjs]
created: 2026-12-10 11:47
---

## Background

Pemilik (10 Desember 2026) bertanya apakah cukup aman mempercayakan
`## Request` dan `## Done when` sepenuhnya ke planner, karena tiket baru
lahir dengan kedua bagian itu kosong. Tiket lahir dari permintaan pemilik
(dicatat mandor), titipan sesi lain (dicatat mandor), pecahan tiket (oleh
planner), dan tindak lanjut (cacat dijadikan tiket oleh papan; saran
perbaikan lewat kotak masuk).

Mandor menjawab: kontrak memang ditulis saat tiket menuju todo (keputusan
pemilik, audit 8 Desember, butir 2 dan 15) dan tidak ada tiket masuk todo
tanpa kontrak yang dilihat pemilik. Risikonya ada di Background yang terlalu
tipis, karena konteks paling kaya ada saat tiket lahir lalu hilang. Contoh:
- tiket cacat 261209120401 berisi satu paragraf nama variabel, bagian
  How to reproduce kosong, padahal worker yang menemukannya tahu langkahnya;
- tiket 261210101301–101303 bersandar pada berkas di luar repo
  (nukitu-lab/_lab/), yang bisa pindah atau hilang.

Usulan mandor, disetujui pemilik ("Saya ikut usulanmu. tolong jadikan tiket
ke-4. Langsung masuk antrian todo dan jalankan saja."): kontrak tetap ditulis
saat menuju todo, tetapi Background diperkuat saat tiket lahir:
1. satu kalimat "Berhasil kalau …" dengan kata-kata peminta;
2. cacat dan bug: How to reproduce diisi oleh yang menemukannya, saat itu;
3. bukti penting disalin ringkas ke tiket, tautan ke luar hanya tambahan.

## Request

Setiap tiket yang lahir membawa cukup bahan bagi planner untuk menulis
kontraknya kelak tanpa menebak: ide baru memuat kalimat "Berhasil kalau …"
dengan kata-kata peminta, cacat memuat langkah mereproduksinya dari yang
menemukannya, dan bukti dari luar repo disalin ringkas ke tiket. Request dan
Done when tetap ditulis saat tiket menuju todo.

## Done when

- [ ] Ide baru yang dicatat mandor, dari pemilik atau dari sesi lain, memuat di Background satu kalimat "Berhasil kalau …" dengan kata-kata peminta (petunjuk mandor menyuruhnya, dengan contoh).
- [ ] Cacat yang dicatat sebagai tindak lanjut, oleh reviewer atau oleh mandor dari laporan worker, menjadi tiket yang bagian How to reproduce-nya sudah berisi langkah bernomor yang berakhir pada apa yang terjadi; papan menolak mencatat cacat tanpa langkah itu dan menyebut cara memberikannya.
- [ ] Laporan worker untuk masalah di luar tiket meminta langkah mereproduksinya untuk setiap cacat.
- [ ] Petunjuk mandor menyuruh menyalin ringkasan bukti dari luar repo ke tiket; tautan hanya tambahan.
- [ ] Planner, saat menulis Request dan Done when, berangkat dari kalimat "Berhasil kalau …" bila ada.
- [ ] Tiket yang sudah ada di papan tidak diubah.
- [ ] Setiap pembaca tetap di bawah anggaran katanya, dan seluruh tes lulus.

## Out of scope

Mengisi Request dan Done when saat tiket lahir; mengubah tiket lama.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Lane standard: mengubah teks yang dibaca mandor, worker, reviewer dan planner serta perintah followup; reviewer memastikan tidak ada aturan yang hilang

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

- [x] Ide baru yang dicatat mandor, dari pemilik atau dari sesi lain, memuat di Background satu kalimat "Berhasil kalau …" dengan kata-kata peminta (petunjuk mandor menyuruhnya, dengan contoh).
- [x] Cacat yang dicatat sebagai tindak lanjut, oleh reviewer atau oleh mandor dari laporan worker, menjadi tiket yang bagian How to reproduce-nya sudah berisi langkah bernomor yang berakhir pada apa yang terjadi; papan menolak mencatat cacat tanpa langkah itu dan menyebut cara memberikannya.
- [x] Laporan worker untuk masalah di luar tiket meminta langkah mereproduksinya untuk setiap cacat.
- [x] Petunjuk mandor menyuruh menyalin ringkasan bukti dari luar repo ke tiket; tautan hanya tambahan.
- [x] Planner, saat menulis Request dan Done when, berangkat dari kalimat "Berhasil kalau …" bila ada.
- [x] Tiket yang sudah ada di papan tidak diubah.
- [x] Setiap pembaca tetap di bawah anggaran katanya, dan seluruh tes lulus.

## Out of scope

Mengisi Request dan Done when saat tiket lahir; mengubah tiket lama.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Assumptions
- A1 [technical] Langkah reproduksi cacat diberikan lewat opsi --steps, satu langkah per baris bernomor 1, 2, 3 tanpa loncat; papan tidak bisa memeriksa bahwa langkah terakhir berakhir pada apa yang terjadi, jadi itu hanya diminta di pesan dan petunjuk
  Why: Penomoran bisa diperiksa mesin, isi kalimat terakhir tidak
  If wrong: Longgarkan atau perketat reproSteps di perintah followup

## Decisions
- Lane standard: mengubah teks yang dibaca mandor, worker, reviewer dan planner serta perintah followup; reviewer memastikan tidak ada aturan yang hilang
- Kalimat 'Berhasil kalau …' ditulis di petunjuk mandor dan planner sebagai 'Succeeds when …' dalam bahasa papan, dengan contoh bahasa Indonesia, karena petunjuk berbahasa Inggris dan papan lain bisa berbahasa lain
- Brief planner harus menyisakan 100 kata (tes yang ada); aturan baru dipendekkan dan kalimat 'laporanmu menyebut tiap saran diikuti atau tidak' diringkas jadi 'katakan alasannya di Advice:', karena baris Advice di format laporan sudah memintanya

## Handoff
k2 followup <id> defect kini wajib --steps: langkah bernomor 1, 2, 3, satu per baris tanpa loncat; tanpa itu ditolak dengan pesan yang menyebut cara memberikannya, dan langkahnya mengisi How to reproduce tiket baru. Pemeriksaan ada di reproSteps (core/cmd-record.mjs), sesudah pemeriksaan baris # pada teks masalah. Petunjuk: mandor menulis kalimat 'Succeeds when …' (Berhasil kalau …) dengan kata-kata peminta dan menyalin ringkas bukti dari luar repo; mandor mengembalikan cacat tanpa langkah ke agennya; laporan worker meminta langkah per cacat; reviewer memakai --steps; planner berangkat dari kalimat itu. Jangan rusak: brief planner menyisakan tepat 100 kata (1399), worker 1443, mandor 2355.

## Review
- 2026-12-10 standard, round 1, at 84c6c72: passed.
  1: dibaca di SKILL.md (petunjuk mandor tidak dicetak k2): ide baru dari pemilik atau sesi lain berakhir pada satu kalimat 'Succeeds when …' / 'Berhasil kalau …' dengan kata-kata peminta, dengan contoh
  2: dijalankan di repo percobaan dengan k2 dari worktree: tanpa --steps, langkah tak bernomor, dan nomor loncat ditolak (rc=1, pesan menyebut --steps dan formatnya); dengan langkah 1-2 tiket backlog lahir dengan How to reproduce berisi kedua langkah; brief reviewer dan SKILL memakai --steps
  3: k2 brief --role worker pada tiket in_progress di repo percobaan mencetak baris Outside the ticket yang meminta langkah bernomor per cacat
  4: dibaca di SKILL.md: bukti dari luar repo disalin ringkas ke Background, tautan hanya tambahan
  5: k2 brief --role planner mencetak 'Write them from its Background, its "Succeeds when …" sentence first'; baris Advice: di format laporan tetap meminta followed/not followed dan alasannya
  6: git diff main...HEAD -- .kerjaan2 kosong
  7: wc -w skills/kerjaan2/*.md = 2355 (<2500); tes anggaran dan seluruh suite lulus saat submit pada konten yang sama
  note: --steps dengan \n harfiah (seperti contoh di k2 help) lolos sebagai satu langkah; dicatat sebagai cacat 261210123801. Bantuan k2 juga kini terpecah dua baris karena \n di template string cli.mjs. Tidak ada skrip cek lain di repo selain tes.

## Follow-ups
- F1 [ticketed] Langkah reproduksi dengan n harfiah lolos sebagai satu langkah
  → 261210123801

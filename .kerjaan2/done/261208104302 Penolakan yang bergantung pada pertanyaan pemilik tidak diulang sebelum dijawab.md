---
type: bug
priority: high
lane: standard
labels: []
blocked_by: [261208180501, 261202135501]
related: []
touches: [roles/reviewer.md, roles/worker.md, core/cmd-work.mjs, tests/k2.test.mjs]
created: 2026-12-08 10:43
---

## Background

Usulan pialang (2026-12-08), dari kejadian yang diceritakan pemilik. Tiket nukitu 261207045603 (dashboard Admin tanpa dunia contoh) ditolak reviewer tiga kali sebelum lolos di putaran keempat. Pemilik ingat penyebabnya ada di permintaan, bukan di worker: "worker seperti sudah berusaha keras bekerja sesuai tupoksinya tetapi sebenarnya kesalahan ada di requirement itu sendiri." Tentang data prototipe pemilik menambahkan: "sebenarnya boleh-boleh saja dipakai, tetapi kalau memang menyulitkan sebaiknya ditinggalkan."

Jejak tiket itu (dibaca dari papan nukitu, tanpa menulis): sebelum penyerahan pertama, worker sudah mengajukan pertanyaan Q1 untuk butir 5 (pembanding Admin dengan dunia contoh yang tersisa): sisanya dipindah ke tiket lanjutan (rekomendasinya) atau tiket ditahan sampai semuanya diganti. Ketiga penolakan semuanya pada butir 5, dan putaran pertama reviewer menulis "Q1 masih menunggu". Pemilik baru menjawab setelah putaran keempat lolos: "untuk tes yang sudah lolos, 'sementara ini' ada tidak masalah", yaitu pilihan yang direkomendasikan worker sejak awal. Jadi dua sampai tiga putaran worker dan reviewer dipakai untuk mengerjakan pilihan yang akhirnya tidak diminta pemilik, karena pertanyaannya belum sampai atau belum dijawab. Skill pialang sekarang menyuruh menahan pertanyaan pemilik selama ada agen yang bekerja.

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Catatan pialang (urutan, 2026-12-08): prioritas tinggi; tiga putaran worker dan reviewer terbuang di nukitu 261207045603.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

Catatan perencana (2026-12-08): mekanismenya sudah ada di kode. Worker yang bertanya `--blocking` membangun pilihan yang ia rekomendasikan; tiket yang lolos review ditahan sebelum masuk main sampai pemilik menjawab, dan jawaban yang berbeda mengirimnya kembali ke worker (uji "a question for the owner never stops the work..." dan "an answer that differs ... sends the ticket back"). Yang hilang ada di aturan reviewer: di nukitu ia menolak butir 5 tiga kali karena "Q1 masih menunggu", padahal butir itu sudah terpenuhi menurut pilihan A yang dibangun worker. Penolakan butir 1 di putaran 1 tidak bergantung pada Q1 dan tetap sah; putaran 2 dan 3 yang tidak perlu terjadi.

## Request

Bila sebuah butir `Done when` hanya terpenuhi menurut salah satu pilihan dari pertanyaan menahan (`k2 ask --blocking`) yang masih terbuka, reviewer menilainya menurut pilihan yang dibangun worker (rekomendasinya) dan tidak mengembalikan tiket karena pertanyaan itu belum dijawab. Tiket yang lolos ditahan sebelum masuk main sampai pemilik menjawab, seperti sekarang; jawaban yang berbeda mengirimnya kembali ke worker. Temuan yang tetap salah apa pun jawabannya tetap menahan.

## Done when

- [x] Peran reviewer menyatakan: butir yang terpenuhi menurut pilihan yang dibangun worker untuk pertanyaan menahan yang masih terbuka tidak menahan; baris vonisnya menyebut nomor pertanyaan dan pilihan yang dinilai. Temuan yang salah apa pun jawabannya tetap menahan.
- [x] Brief reviewer (`k2 brief <id> --role reviewer`) mencetak setiap pertanyaan menahan yang masih terbuka di tiket itu, dengan pengingat aturan di atas; tiket tanpa pertanyaan terbuka tidak mendapat baris itu.
- [x] Peran worker menyatakan: butir seperti itu dicentang dengan bukti yang menyebut nomor pertanyaan dan pilihan yang dibangun, bukan dibiarkan terbuka atau dicentang seolah lengkap tanpa menyebutnya.
- [x] Uji otomatis: brief reviewer menampilkan pertanyaan menahan yang terbuka dan tidak menampilkannya setelah dijawab; tiket dengan pertanyaan menahan terbuka yang diloloskan reviewer tidak masuk main sampai dijawab.
- [x] Teks aturan baru tetap dalam batas per pembaca dari tiket 261208180501; aturan yang diganti atau dipangkas disebut di tiket.
- [x] Seluruh tes lulus.

## Out of scope

Kapan mandor menyampaikan pertanyaan ke pemilik (aturan di `SKILL.md` tetap); cara penolakan dan jalur `k2 answer` yang sudah ada; pertanyaan yang tidak menahan.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Di nukitu 261207045603 worker bertanya Q1 (menahan) dan membangun pilihan A; reviewer menolak butir 5 tiga kali karena 'Q1 masih menunggu'; pemilik akhirnya memilih A. Kode sudah menahan tiket yang lolos sebelum merge sampai pertanyaannya dijawab. (a) Aturan reviewer: butir yang terpenuhi menurut pilihan yang dibangun lolos dengan menyebut Q-nya, dan brief reviewer mencetak pertanyaan menahan yang terbuka. (b) Vonis baru 'menunggu pemilik': tiket tidak kembali ke worker dan mandor segera bertanya ke pemilik walau agen lain bekerja; kode lebih banyak, pemilik disela. (c) Hanya aturan teks, tanpa baris di brief. Rekomendasi (a): memakai penahan yang sudah ada.
  → a — aturan reviewer ditambah pengingat pertanyaan terbuka di brief reviewer; memakai penahan sebelum merge yang sudah ada. (owner, 2026-12-08)
- Q2 [answered] Tiket yang lolos dengan pertanyaan menahan terbuka ditahan sebelum merge; mandor menyampaikan pertanyaannya baru saat k2 next berkata IDLE (aturan SKILL.md), dan tiket yang blocked_by ke tiket itu ikut menunggu. (a) Tetap: antrean lain jalan terus, pemilik ditanya sekali di akhir. (b) Mandor menyampaikan pertanyaan tiket yang tertahan itu segera walau agen lain bekerja: tiket lebih cepat masuk main, pemilik disela di tengah antrean, SKILL.md ikut berubah. Rekomendasi (a): pekerjaan tidak lagi diulang, jadi menunggu hanya menunda masuk main.
  → a — tetap ditanyakan saat papan kosong. (owner, 2026-12-08)

## Decisions
- Lane standard: teks peran dan satu baris di brief reviewer, dengan uji
- Menunggu 261208180501 dan 261202135501: ketiganya mengubah teks aturan worker dan reviewer; atas arahan pialang tiket teks aturan tidak berjalan bersamaan, dan sisa kata dihitung ulang sesudah yang sebelumnya masuk main
- Aturan baru murni tambahan (CLAUDE.md: aturan baru boleh ditambah selama pembacanya di bawah batas); tidak ada aturan yang diganti atau dipangkas. Reviewer +61 kata, worker +33 kata.
- Bagian pertanyaan terbuka hanya dicetak di brief reviewer mode first dan round2: reviewer integrasi tidak menilai butir Done when, jadi pengingat itu tidak berlaku baginya.

## Handoff
Reviewer tidak lagi menolak butir karena pertanyaan menahan (ask --blocking) masih terbuka: ia menilai butir menurut pilihan yang dibangun worker dan menyebut Q serta pilihannya di catatan; temuan yang salah apa pun jawabannya tetap menahan. Brief reviewer (first/round2) mencetak bagian 'Blocking questions still open' dari t.record.questions berstatus blocking, setelah klaim worker; tidak tercetak bila tidak ada. Peran worker: butir seperti itu dicentang dengan bukti menyebut Q dan pilihan. Penahan sebelum merge dan jalur answer --agrees/--differs tidak diubah dan harus tetap menahan tiket yang lolos sampai dijawab.

## Review
- 2026-12-08 standard, round 1, at 4ffdc29: passed.
  1: roles/reviewer.md blok mode:first,round2 berisi aturan (terbuka bukan alasan menolak, nilai menurut pilihan dibangun, catatan sebut Q dan pilihan, temuan salah apa pun jawabannya tetap menahan); uji baru memeriksa teks itu di brief dan gagal bila teks diubah (mutasi di salinan)
  2: uji 'the reviewer brief lists each blocking question still open...' lulus: tanpa pertanyaan tanpa bagian itu, Q1/Q3 menahan tercetak, Q2 biasa tidak, Q3 hilang setelah dijawab di round2; mutasi filter status di cmd-work.mjs membuat uji gagal
  3: roles/worker.md blok @@ always (tercetak di setiap brief worker) menambah aturan centang dengan bukti menyebut Q dan pilihan; dinilai dengan membaca teks dan tag blok
  4: uji yang sama: pass mencetak 'waits for the owner's answer to Q1', land kode 4, berkas tidak di main, LANDED setelah answer Q1; uji lama 'a question for the owner never stops...' dan 'an answer that differs...' juga lulus
  5: tiga uji anggaran per pembaca (brief 1.500) lulus di salinan HEAD; aturan murni tambahan, dicatat di Decisions sesuai CLAUDE.md ('a purely new rule may be added while its readers stay under their limit')
  6: brief mencatat k2 test lulus pada konten persis ini (2c9deb4177); tidak dijalankan ulang
  note: tidak ada AGENTS.md; tidak ada skrip/CI lain selain perintah tes

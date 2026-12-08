---
type: task
priority: high
lane: standard
labels: []
blocked_by: [261208184401]
related: []
touches: [tests/k2.test.mjs, CLAUDE.md, README.md, docs/blueprint.md]
created: 2026-12-08 18:05
---

## Background

Tes anggaran menjumlahkan semua teks di `skills/kerjaan2/`, `roles/`, dan `agents/`: 6.244 dari 6.250 (`docs/audit-kemampuan.md`, K5). Tidak ada agen yang membaca semuanya: dalam satu langkah worker membaca 788 kata, reviewer 806, planner 1.046, mandor 2.312, ditambah pelajaran untuk worker dan planner yang tidak terhitung. Tiket 261202104501 harus menunggu pemilik menaikkan anggaran karena 223 kata contoh untuk mandor yang tidak pernah dibaca worker, dan lima belas tiket backlog akan mengubah teks aturan dengan sisa 6 kata.

Keputusan pemilik (2026-12-08, "A4-5 -> Setuju."): anggaran dihitung per pembaca, termasuk pelajaran, menggantikan batas total 6.250; contoh angka dari pialang: mandor 2.500 kata, setiap brief agen 1.500 kata. Yang dijaga adalah beban baca satu agen dalam satu langkah; total berkas boleh bertambah. Tes anggaran diganti; `CLAUDE.md` dan blueprint mencatat batas baru sebagai keputusan pemilik.

Catatan pialang (urutan, 2026-12-08): kerjakan lebih dulu dari kelima belas tiket kelompok teks aturan; tiket-tiket itu diberi `blocked_by` ke tiket ini.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Batas total 6.250 kata untuk teks aturan agen diganti batas per pembaca: yang dibaca satu agen dalam satu langkah. Uji anggaran menghitung setiap pembaca (mandor, worker, reviewer, planner) dan setiap brief yang bisa dicetak `k2 brief` untuk peran itu, dengan jatah untuk pelajaran; batas baru dicatat sebagai keputusan pemilik di `CLAUDE.md`, `README.md`, dan blueprint. Isi teks aturan tidak diubah.

## Done when

- [x] Uji anggaran total diganti uji per pembaca. Mandor: `skills/kerjaan2/SKILL.md` ditambah `skills/kerjaan2/explaining.md`. Worker, reviewer, planner: `agents/<peran>.md` ditambah blok `roles/<peran>.md` yang dipilih `k2 brief` untuk setiap gabungan jalur (light, standard, strict) dan mode yang bisa terjadi, dipilih dengan aturan pemilihan blok yang sama dengan `k2 brief` (bukan salinan terpisah yang bisa menyimpang).
- [x] Batas (jawaban Q1 dan Q2): mandor 2.500 kata; setiap brief agen 1.500 kata teks aturan; pelajaran mendapat jatah tetap 400 kata di atas 1.500 itu, tertulis di uji sebagai angka bernama dan di CLAUDE.md, dijaga oleh audit pelajaran (tiket 261208162001), bukan oleh uji ini.
- [x] Bila satu gabungan melewati batas, uji gagal dengan pesan yang menyebut pembaca, jalur, mode, jumlah kata, dan batasnya. Terbukti di salinan: kata tambahan pada satu blok mode membuat uji merah dan pesan menyebut gabungan itu.
- [x] Tidak ada lagi batas total: kata tambahan pada blok yang tidak pernah dibaca bersama blok terpanjang (mis. `mode:integrate` worker) tidak membuat uji gagal selama setiap gabungan masih di bawah batas.
- [x] `CLAUDE.md` (Working rules) dan `README.md` menyebut batas per pembaca menggantikan 6.250, dan aturan 'a new rule names the rule it removes or replaces' diganti jawaban Q3: aturan yang menggantikan aturan lama wajib menghapus yang lama; aturan baru murni boleh selama pembacanya di bawah batas; blueprint mendapat catatan keputusan pemilik 8 Desember 2026 (K5 di `docs/audit-kemampuan.md`) yang menyebut apa yang diganti (angka di §9 dan catatan 7 Desember tentang 6.250).
- [x] Jumlah kata gabungan terpanjang setiap pembaca dan sisanya terhadap batas ditulis di Handoff, supaya tiket teks aturan berikutnya tahu ruangnya.
- [x] Seluruh tes lulus.

## Out of scope

Mengubah isi teks aturan di `skills/`, `roles/`, `agents/`; merapikan, membatasi, atau mengaudit pelajaran di papan mana pun (tiket 261208162001); angka di `docs/audit-kemampuan.md` dan `docs/audit/` (laporan bertanggal, tidak dihitung ulang).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Batas kata per pembaca berapa? Sekarang gabungan terpanjang (agents/<peran>.md + blok roles yang dipilih k2 brief): mandor 2.312 (SKILL.md+explaining.md), planner 1.244, worker 1.128, reviewer 1.048. (a) Mandor 2.500, brief 1.500 (angka contoh pialang): sisa mandor 188, planner 256, worker 372, reviewer 452; tiket yang mengubah SKILL.md masih harus memangkas. (b) Mandor 3.000, brief 1.500: ruang mandor 688; mandor membaca lebih banyak tiap sesi. (c) Angka lain. Rekomendasi (a): sudah disetujui pemilik dan menjaga beban mandor kecil; menaikkan nanti cukup satu keputusan.
  → a — mandor 2.500 kata, setiap brief agen 1.500 kata. (owner, 2026-12-08)
- Q2 [answered] Pelajaran (.kerjaan2/lessons.md, dicetak ke worker dan planner) berbeda per papan (kerjaan2 597 kata, nukitu 1.565), jadi uji di repo plugin tak bisa menghitungnya. (a) Jatah tetap 400 kata di atas 1.500 teks peran (satu langkah paling banyak sekitar 1.900 kata); sama dengan pemicu audit pelajaran tiket 261208162001. (b) 400 diambil dari dalam 1.500: teks peran maksimal 1.100, planner (1.244) dan worker (1.128) sudah lewat, harus memangkas dulu dan tak ada ruang untuk tiket berikutnya. (c) k2 brief memotong pelajaran agar muat: bertentangan dengan keputusan 'relevansi, bukan jumlah kata'. Rekomendasi (a).
  → a — jatah tetap 400 kata pelajaran di atas 1.500 kata aturan, dijaga oleh audit pelajaran. (owner, 2026-12-08)
- Q3 [answered] Aturan 'aturan baru menyebut aturan yang dihapus atau digantinya' (CLAUDE.md, README; dibuat saat total hampir habis) tetap? (a) Tetap: tiap tiket teks aturan harus memangkas sesuatu; teks ramping, tiket lebih lama, bisa memangkas yang masih berguna. (b) Diubah: yang menggantikan aturan lama wajib menghapus yang lama; tambahan murni boleh selama pembacanya di bawah batas. (c) Dihapus; hanya batas per pembaca yang menjaga. Rekomendasi (b): tak ada dua aturan untuk hal yang sama, tanpa memaksa memangkas hal yang tak berhubungan.
  → b — aturan yang menggantikan aturan lama wajib menghapus yang lama; aturan baru murni boleh selama pembacanya di bawah batas. (owner, 2026-12-08)

## Assumptions
- A1 [unseen] Yang dihitung hanya berkas teks aturan (agents/<peran>.md dan blok roles/<peran>.md yang dipilih; SKILL.md dan explaining.md untuk mandor), bukan baris yang dicetak kode k2 brief (kepala brief, keadaan papan) dan bukan isi tiket
  Why: Uji anggaran yang sekarang juga hanya menghitung berkas; baris dari kode dan isi tiket berbeda per tiket dan bukan aturan yang ditulis di repo ini
  If wrong: Ganti uji agar menjalankan k2 brief sungguhan di papan contoh dan menghitung keluarannya tanpa tiket dan pelajaran

## Decisions
- Lane standard: mengganti uji penjaga anggaran dan catatan keputusan; tidak menyentuh data atau izin
- Urutan: pertama; tiket ini tidak menunggu apa pun. Lima belas tiket teks aturan (termasuk 261202135501 dan 261208104302) punya blocked_by ke sini karena ruang kata mereka baru ada setelah batas per pembaca masuk main
- Menunggu 261208184401: keduanya menulis ke docs/blueprint.md, dan tiket definisi ulang ditulis lebih dulu (keputusan pemilik, 8 Desember 2026)
- Kata dihitung dari berkas dengan placeholder {k2} dsb. belum diganti, sama seperti uji lama; brief reviewer jalur light tidak dihitung karena light tidak punya peninjau

## Handoff
Batas total 6.250 kata diganti batas per pembaca. core/cmd-work.mjs kini mengekspor BRIEF_MODES, briefTags, briefCombos dan roleText(root); k2 brief dan uji anggaran memakai fungsi yang sama, jadi mode atau jalur baru harus ditambahkan ke BRIEF_MODES (ada uji yang membandingkannya dengan mode di kode). Gabungan terpanjang dan sisanya: mandor 2.312/2.500 (sisa 188); planner 1.244/1.500 (sisa 256); worker strict resubmit 1.128/1.500 (sisa 372); reviewer standard round2 1.048/1.500 (sisa 452). Pelajaran punya jatah 400 kata di luar uji. Aturan yang menggantikan aturan lama wajib menghapus yang lama.

## Review
- 2026-12-08 standard, round 1, at 7dd14a4: passed.
  1: di salinan, uji 'every reader stays under its word budget' lulus; briefCombos() menghasilkan 25 brief (planner, worker 3x6, reviewer standard/strict x3), blok dipilih briefTags/roleText yang juga dipakai k2 brief; mandor dihitung dari seluruh skills/kerjaan2
  2: FOREMAN_LIMIT 2500, BRIEF_LIMIT 1500, LESSONS_ALLOWANCE 400 bernama di tests/k2.test.mjs dan tertulis di CLAUDE.md; pelajaran tidak dihitung uji
  3: di salinan, +400 kata di blok mode:resubmit worker: uji merah, pesan 'worker, lane strict, mode resubmit: 1528 words, over the limit of 1500'; uji tetap untuk mode:fix juga lulus
  4: di salinan, +400 kata di blok mode:integrate worker (total berkas di atas 6.250): uji hijau
  5: dibaca: CLAUDE.md dan README menyebut batas per pembaca menggantikan 6.250 dan aturan Q3; blueprint menyebut §9, tabel baris 7, catatan 7 Desember, kebiasaan lama; grep tak menemukan sisa 'names the rule'
  6: dihitung ulang dengan briefCombos/roleText di salinan: mandor 2312, planner 1244, worker 1128 (strict resubmit), reviewer 1048 (standard round2), cocok dengan Handoff
  7: brief mencatat suite lulus 2026-12-08 21:21:53 pada 6896062aef; tiga uji anggaran dijalankan ulang per nama di salinan dan lulus
  note: assert FOREMAN_LIMIT === 2500 dst. hanya memeriksa literal (angka terbukti lewat butir 3). Uji mode hanya memindai cmd-work/cmd-record; mode di berkas lain tak terdeteksi (kini tidak ada). Teks aturan tak diubah. Tak ada skrip/CI lain di repo.

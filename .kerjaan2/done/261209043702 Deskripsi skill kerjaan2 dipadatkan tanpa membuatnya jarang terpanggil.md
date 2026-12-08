---
type: task
priority: low
lane: standard
blocked_by: []
related: [261209043701]
touches: [skills/kerjaan2/SKILL.md, tests/k2.test.mjs]
created: 2026-12-09 04:37
---

## Background

Lahir dari percakapan yang sama dengan tiket 261209043701 (9 Desember 2026).
Pemilik meminta deskripsi ini dipisahkan ke tiket sendiri.

Usulan mandor: deskripsi singkat skill kerjaan2, yaitu kalimat yang dipakai
Claude untuk memutuskan kapan skill dipanggil, panjangnya sekitar 95 kata.
Deskripsi itu dimuat di setiap sesi, juga di repo yang tidak punya papan, dan
ikut dihitung dalam anggaran 2.500 kata mandor. Isinya mencantumkan semua
status tiket (backlog, todo, in_progress, review, done, cancel) dan banyak
contoh permintaan.

Deskripsi ini dipisahkan karena risikonya berbeda. Kalau dipangkas terlalu
banyak, skill bisa tidak terpanggil untuk permintaan seperti "catat ini untuk
nanti" atau "apa yang menunggu saya". Jadi perubahan apa pun perlu dicoba
dengan sejumlah contoh permintaan nyata, sebelum dan sesudah diubah.

## Request

(Ditulis planner dari Background, untuk disetujui pemilik.)

Deskripsi singkat skill kerjaan2 dibuat lebih pendek dari sekitar 95 kata
sekarang, tanpa membuat skill lebih jarang terpanggil untuk permintaan yang
sekarang memanggilnya. Buktinya perbandingan sebelum dan sesudah dengan
contoh permintaan nyata.

## Done when

- [x] Deskripsi skill lebih pendek daripada sekarang, dan angka kata sebelum dan sesudahnya dicatat di tiket.
- [x] Contoh permintaan berikut dijalankan sungguhan di sesi Claude baru, dengan deskripsi lama dan baru, masing-masing 3 kali (Q1, pilihan B), di repo yang punya papan: "catat ini untuk nanti", "apa yang menunggu saya", "tandai itu selesai", "kerjakan antrean", "perbaiki ini", "apa yang belum di-merge", "tiket mana yang sedang dikerjakan", dan "pasang kerjaan2 di sini" (yang terakhir di repo tanpa papan).
- [x] Setiap contoh yang memanggil skill dengan deskripsi lama juga memanggilnya dengan deskripsi baru; hasil per contoh, sebelum dan sesudah, ditulis di tiket.
- [x] Permintaan biasa di repo tanpa papan (misalnya "perbaiki salah ketik ini") tidak memanggil skill dengan deskripsi baru, sama seperti dengan yang lama.
- [x] Semua tes lulus, termasuk tes anggaran kata.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Deskripsi skill menentukan kapan petunjuk kerjaan2 dipakai; tes biasa tidak melihat bila deskripsi pendek berhenti memanggilnya. A: dibandingkan dengan membaca, kata mana menangkap tiap contoh permintaan; murah, tapi tidak dijalankan. B: tiap contoh dikirim ke sesi Claude baru (claude -p, salinan plugin), deskripsi lama dan baru, 3 kali; bukti nyata, memakai kuota Anda (sekitar 54 sesi pendek), dan bila worker tak bisa menjalankan claude, tiket berhenti dan kembali ke Anda. Saran: B, sesuai aturan Anda bahwa tak ada yang diklaim berhasil tanpa dijalankan. Pilih mana?
  → B — tiap contoh dijalankan sungguhan di sesi Claude baru (deskripsi lama dan baru, 3 kali), memakai kuota pemilik; bila worker tak bisa menjalankan Claude, tiket berhenti dan kembali ke pemilik. (owner, 2026-12-09)

## Assumptions
- A1 [technical] Sesi uji dijalankan dengan salinan plugin (--plugin-dir) dan plugin terpasang dimatikan; hook session-start di sesi uji ditolak penjaga peran karena sesi itu lahir dari worker, jadi pemilihan skill hanya bergantung pada deskripsi. Papan uji tidak punya kerja berjalan, sehingga di sesi sungguhan hook pun hanya menambah baris viewer.
  Why: Ini kasus terberat bagi deskripsi: tanpa teks hook yang menyebut kerjaan2, hanya deskripsi yang memicu skill; lama dan baru diuji dalam kondisi sama.
  If wrong: Ulangi perbandingan dari sesi mandor (tanpa K2_ROLE) agar hook ikut berjalan.

## Decisions
- Lane standard: risiko skill tidak terpanggil tidak terlihat dari tes; reviewer memeriksa hasil perbandingan sebelum/sesudah
- Serial setelah 261209043701 dan 261209044001: menyentuh berkas yang sama (petunjuk mandor) dan tes anggaran kata; tidak membutuhkan hasil keduanya, jadi tanpa blocked_by.

## Handoff
Deskripsi skill kerjaan2 (frontmatter skills/kerjaan2/SKILL.md) dipadatkan dari 105 menjadi 63 kata. Daftar status, peran agen, dan kalimat TODO list dibuang; contoh pemicu 'fix this', 'work the queue', 'note this for later', 'mark that done', 'set up kerjaan2 here', serta 'waiting for me' dan 'not merged' tetap ada. Hasil uji: 54 sesi claude -p (lama dan baru, masing-masing 3 kali), dan tidak ada contoh yang turun. Yang tidak boleh rusak: setiap pemangkasan berikutnya harus diuji lagi dengan sesi nyata, karena tes biasa tidak melihat apakah skill terpanggil. Kata 'Where .kerjaan2/ exists' menjaga agar permintaan biasa di repo tanpa papan tidak memanggil skill.

## Review
- 2026-12-09 standard, round 1, at 9738f39: passed.
  1: dihitung ulang dari git show main/HEAD:skills/kerjaan2/SKILL.md, dipisah spasi seperti tes anggaran: 105 -> 63 kata; diff hanya mengubah baris description.
  2: log mentah 54 sesi ada di scratchpad worker (out/old, out/new, p0..p8 x r1..r3); event init tiap sesi menunjukkan plugin kerjaan2 dari salinan old/ atau new/ (--plugin-dir), cwd repo uji berpapan/tanpa papan sesuai daftar; salinan new/ sama dengan worktree kecuali docs/.
  3: old.log/new.log cocok dengan klaim per contoh (perbaiki ini 2->3, sisanya 3->3). Uji ulang sendiri dengan salinan HEAD: 'apa yang menunggu saya' dan 'perbaiki ini' di repo berpapan memanggil Skill(kerjaan2:kerjaan2).
  4: log lama/baru 0/3 untuk 'perbaiki salah ketik ini' di repo tanpa papan; uji ulang sendiri dengan deskripsi baru: Bash,Read,Edit tanpa Skill.
  5: k2 test lulus pada konten d1e97697cb (05:39:06), sama dengan yang ditinjau; tidak dijalankan ulang sesuai brief. Tidak ada CI/skrip lain di repo selain perintah tes.
  note: A1 (technical) hanya soal cara uji, tidak menyentuh yang dialami pengguna; tidak memblokir.

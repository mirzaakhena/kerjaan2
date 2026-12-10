---
type: feature
priority: medium
lane: standard
blocked_by: []
related: []
touches: [commands/backlog.md, tests/k2.test.mjs, CLAUDE.md, README.md]
created: 2026-12-10 15:37
---

## Background

Pemilik (10 Desember 2026), setelah mandor menyajikan daftar tiket backlog
sebagai tabel: "Saya suka cara kamu menyajikan tiket-tiket ini. Bisa tolong
kamu buatkan slash command dibawah kerjaan2 untuk menampilkan seperti ini?"

Sajian yang dimaksud (pesan mandor 10 Desember 2026): satu tabel berisi
semua tiket backlog dari yang terbaru, kolom nomor urut, nomor tiket, isi
singkat dalam satu kalimat, dan "Bisa jalan tanpamu?" dengan tanda (✅ bisa
selesai tanpa pemilik, ❓ perlu keputusan pemilik dengan alasannya, ⚠️
bersinggungan atau mungkin tidak relevan lagi, ⏸️ ditunda oleh keputusan
pemilik, atau "perlu kamu hadir"), diikuti catatan apa yang bisa selesai
selagi pemilik tidak ada, dan rekomendasi mandor. Kolom kesiapan adalah
penilaian mandor dari isi tiket dan keputusan yang tercatat, bukan hasil
hitungan k2.

Berhasil kalau: pemilik mengetik satu slash command kerjaan2 dan mendapat
sajian seperti itu untuk papan repo yang sedang dibuka.

Catatan mandor: plugin belum punya folder perintah (commands/); anggaran
kata mandor 2.355 dari 2.500.

## Request

Plugin kerjaan2 punya slash command `/kerjaan2:backlog`. Mengetiknya di repo
yang berpapan membuat mandor menyajikan semua tiket backlog sebagai tabel
seperti contoh di atas, diikuti catatan apa yang bisa selesai selagi pemilik
tidak ada, dan rekomendasi mandor.

## Done when

- [x] Dalam sesi Claude Code yang memuat plugin dari kode ini, mengetik `/kerjaan2:backlog` di repo coba dengan beberapa tiket backlog menghasilkan satu tabel berisi semua tiket backlog dari yang terbaru, dengan kolom nomor urut, nomor tiket, isi singkat satu kalimat, dan "Bisa jalan tanpamu?" bertanda ✅, ❓ (dengan alasannya), ⚠️, ⏸️ atau "perlu kamu hadir".
- [x] Di bawah tabel ada catatan apa yang bisa selesai selagi pemilik tidak ada, dan rekomendasi mandor.
- [x] Tabel dan catatannya ditulis dalam bahasa pemilik; papan tidak berubah karena perintah ini (tidak ada tiket yang dipindah atau disunting).
- [x] Teks perintah dihitung dalam anggaran kata mandor dan tes anggaran kata menghitungnya; mandor tetap di bawah batasnya.
- [x] README menyebut perintah ini.
- [x] Seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Assumptions
- A1 [business] Nama perintahnya /kerjaan2:backlog
  Why: Pemilik meminta slash command di bawah kerjaan2 untuk menampilkan tiket backlog; nama itu menyebut isinya
  If wrong: Ganti nama berkas commands/backlog.md dan sebutannya di README
- A2 [business] Teks perintah dihitung dalam anggaran kata mandor (2.500), dan CLAUDE.md menyebut commands/ di aturan anggaran itu
  Why: Anggaran per pembaca menghitung apa yang dibaca satu agen dalam satu langkah; saat perintah diketik, mandor membaca teks itu bersama skill-nya
  If wrong: Keluarkan commands/ dari hitungan mandor di tes anggaran dan di CLAUDE.md, dan beri perintah anggaran sendiri
- A3 [business] Tanda kesiapan dipakai persis seperti sajian mandor 10 Desember: ✅, ❓ dengan alasannya, ⚠️, ⏸️, atau 'perlu kamu hadir'; tabel diurutkan dari tiket terbaru
  Why: Pemilik meminta sajian seperti yang ia sukai
  If wrong: Ubah daftar tanda atau urutan di teks perintah

## Decisions
- Lane standard: teks perintah baru plus perubahan tes anggaran kata; light butuh izin pemilik untuk menurunkan lane
- Jalan bersama 261210131301 dan 261210125601: berkas perintah baru, tes anggaran untuk mandor, CLAUDE.md dan README; tidak menyentuh brief agen maupun viewer
- Perintah plugin Claude Code ditaruh di commands/backlog.md di akar plugin (namanya /kerjaan2:backlog), teksnya dalam bahasa Inggris seperti teks agen lain. Isinya menyuruh mandor membaca k2 ls backlog dan k2 show tiap tiket, lalu menyajikan tabel; kesiapan adalah penilaian mandor, bukan hitungan k2, jadi tidak ada perintah k2 baru
- Anggaran kata: mandor kini 2.355 dari 2.500, dan tiket 261210154101 akan menambah sekitar 15 kata ke teks mandor; teks perintah paling banyak sekitar 110 kata. Tes anggaran menghitung skills/kerjaan2/ ditambah setiap berkas commands/ sebagai bacaan mandor
- Butir 1 dibuktikan dengan menjalankan sesi sungguhan: claude -p --plugin-dir <worktree> "/kerjaan2:backlog" di repo coba /tmp/k2-try-<id> yang punya beberapa tiket backlog; keluarannya disalin ringkas sebagai bukti
- Diralat: jalan bersama 261210131301 saja; 261210125601 menunggu keduanya
- 2026-12-10 may run beside 261210131301 (together in queue.yml): berkas terpisah (viewer saja; berkas perintah baru, tes anggaran mandor, CLAUDE.md, README), tanpa data atau berkas bernomor bersama
- k2 inbox tidak disebut di perintah: tanda kesiapan diambil dari isi tiket dan keputusan tercatatnya, dan anggaran mandor tinggal sedikit

## Handoff
Slash command baru /kerjaan2:backlog di commands/backlog.md (folder commands/ pertama di plugin, teks Inggris, 110 kata). Mandor membaca papan saja (k2 ls backlog, k2 show tiap tiket) lalu menyajikan tabel backlog terbaru-dulu dengan tanda kesiapan ✅ ❓ ⚠️ ⏸️ atau 'needs you present', lalu apa yang bisa selesai tanpa pemilik dan rekomendasi. Tes anggaran (readerLoads di tests/k2.test.mjs) kini menghitung skills/kerjaan2/ ditambah setiap berkas commands/ untuk mandor: 2.465 dari 2.500, jadi sisa ruang mandor hanya 35 kata. Yang tidak boleh rusak: perintah tidak boleh menyuruh k2 yang menulis papan (tes 'only reads the board' memeriksa hanya ls dan show).

## Review
- 2026-12-10 standard, round 1, at 734ea74: passed.
  1: claude -p "/kerjaan2:backlog" --plugin-dir <worktree> di repo coba baru (4 tiket backlog, bahasa Indonesian): satu tabel dari ID terbaru, kolom No., ID, Tiket satu kalimat, 'Bisa jalan tanpa Anda?' dengan ⏸️, ⚠️, ❓ beserta alasannya, ✅
  2: sesi yang sama: di bawah tabel ada 'Yang bisa selesai saat Anda pergi' dan 'Rekomendasi saya' dengan alasan
  3: sajian berbahasa Indonesia; shasum semua berkas .kerjaan2 sebelum dan sesudah sama, git status bersih; teks perintah hanya menyebut k2 ls dan k2 show
  4: hitung ulang di worktree: SKILL.md 2141 + explaining.md 214 + commands/backlog.md 109 = 2464 dari 2500; readerLoads membaca commands/ dan tes baru (backlog.md ditumbuhkan ke 2501) gagal bila commands/ tidak dihitung (dibaca)
  5: README menyebut /kerjaan2:backlog setelah 'k2 help' dan di bagian anggaran (dibaca dari diff)
  6: brief: node --test tests/*.test.mjs lulus 2026-12-10 15:54:48 pada isi yang sama (c147b9e0c1); tidak dijalankan ulang
  note: sisa ruang mandor 36 kata. Tidak ada AGENTS.md atau skrip/CI lain selain perintah tes

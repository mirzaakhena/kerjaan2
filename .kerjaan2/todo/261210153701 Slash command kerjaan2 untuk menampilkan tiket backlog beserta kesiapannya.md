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

- [ ] Dalam sesi Claude Code yang memuat plugin dari kode ini, mengetik `/kerjaan2:backlog` di repo coba dengan beberapa tiket backlog menghasilkan satu tabel berisi semua tiket backlog dari yang terbaru, dengan kolom nomor urut, nomor tiket, isi singkat satu kalimat, dan "Bisa jalan tanpamu?" bertanda ✅, ❓ (dengan alasannya), ⚠️, ⏸️ atau "perlu kamu hadir".
- [ ] Di bawah tabel ada catatan apa yang bisa selesai selagi pemilik tidak ada, dan rekomendasi mandor.
- [ ] Tabel dan catatannya ditulis dalam bahasa pemilik; papan tidak berubah karena perintah ini (tidak ada tiket yang dipindah atau disunting).
- [ ] Teks perintah dihitung dalam anggaran kata mandor dan tes anggaran kata menghitungnya; mandor tetap di bawah batasnya.
- [ ] README menyebut perintah ini.
- [ ] Seluruh tes lulus.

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

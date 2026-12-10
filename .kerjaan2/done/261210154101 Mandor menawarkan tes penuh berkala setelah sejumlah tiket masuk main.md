---
type: feature
priority: high
lane: standard
blocked_by: [261210153001]
related: [261210153001]
touches: [core/cmd-work.mjs, core/cmd-board.mjs, core/board.mjs, core/roles.mjs, core/cli.mjs, skills/kerjaan2/SKILL.md, docs/blueprint.md, README.md, tests/k2.test.mjs]
created: 2026-12-10 15:41
---

## Background

Lahir dari pemecahan tiket 261210153001 oleh planner (10 Desember 2026):
tiket itu kini hanya membuat tiket masuk main dengan tesnya sendiri; tiket ini
memegang separuh lainnya, tes penuh berkala yang ditawarkan mandor.

Pemilik (10 Desember 2026), dalam brainstorming tiket 261210125601: "Saya
merasa lebih worthed untuk menjalankan test penuh secara berkala daripada
setiap kali merge. Jadi foreman bisa menawarkan kepada user. Mungkin bisa
diberikan batasan jumlah tiket tertentu sehingga bisa mentrigger untuk
mengingatkan. Tapi ini hanya sebatas mengingatkan saja, bukan memaksakan atau
otomatis jalan."

Catatan mandor yang dibawa ke sini: bila tes penuh berkala gagal, kerusakan
berasal dari tiket yang masuk sejak tes penuh terakhir yang lulus; k2 menyebut
daftarnya, mandor membuat satu tiket perbaikan yang tertaut ke tiket-tiket
itu. Data: hanya 7 dari sekitar 1.970 jalan tes penuh di 12 papan gagal saat
merge tanpa konflik git; satu jalan tes penuh kerjaan2 sekitar 9 menit.

Berhasil kalau: setelah sejumlah tiket masuk main tanpa tes penuh, mandor
menawarkan tes penuh kepada pemilik, tes itu hanya jalan bila pemilik
menerimanya, dan bila gagal pemilik tahu tiket mana saja yang mungkin
penyebabnya.

## Request

Papan menghitung tiket yang masuk main sejak tes penuh terakhir. Setelah
jumlahnya mencapai batas papan, mandor menawarkan tes penuh kepada pemilik
saat antrean diam; tes penuh hanya jalan atas persetujuan pemilik, pada main,
dan hasilnya dicatat. Bila gagal, k2 menyebut tiket-tiket yang masuk sejak
tes penuh terakhir yang lulus, dan mandor membuat satu tiket perbaikan yang
tertaut ke semuanya.

## Done when

- [x] Setelah sejumlah tiket (batas papan, bawaan 5, bisa diubah di setelan papan) masuk main sejak tes penuh terakhir, `k2 next` saat antrean diam menawarkan tes penuh dan menyebut jumlah serta nomor tiket-tiket itu; di bawah batas tidak ada tawaran.
- [x] Tidak ada tes penuh yang berjalan sendiri: ia hanya jalan lewat satu perintah yang dijalankan mandor setelah pemilik menerima tawaran, pada main, dengan batas waktu tes yang sama.
- [x] Tes penuh yang lulus mencatat hasilnya, dan hitungan tiket sejak tes penuh terakhir kembali nol.
- [x] Tes penuh yang gagal menyebut tiket-tiket yang masuk sejak tes penuh terakhir yang lulus dan baris terakhir keluarannya, dan memberi tahu mandor cara membuat satu tiket perbaikan yang tertaut (related) ke tiket-tiket itu.
- [x] Pemilik yang menolak tawaran tidak ditanya lagi sampai tiket berikutnya masuk main.
- [x] Cetak biru dan README menjelaskan tes penuh berkala; teks mandor tetap dalam anggaran katanya.
- [x] Seluruh tes lulus.

## Out of scope

- Tawaran sebelum rilis: k2 tidak tahu kapan sebuah proyek merilis.
- Menjalankan tes penuh secara otomatis.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Assumptions
- A1 [business] Batas bawaan 5 tiket sejak tes penuh terakhir, diubah lewat setelan papan full_test_every
  Why: Pemilik meminta batas jumlah tiket tanpa menyebut angkanya; 5 tiket kira-kira satu antrean semalam, dan satu tes penuh kerjaan2 sekitar 9 menit
  If wrong: Ubah nilai bawaan di setelan papan
- A2 [business] Tawaran hanya muncul saat antrean diam (IDLE), tidak sebelum rilis
  Why: Pemilik ingin hanya diingatkan, tidak dipaksa; k2 tidak tahu kapan proyek merilis, dan saat antrean diam tidak ada tiket yang tertunda karenanya
  If wrong: Tambahkan pemicu lain di k2 next

## Decisions
- Lane standard: perintah mandor baru, hitungan di papan dan teks mandor
- blocked_by 261210153001: tawaran tes penuh hanya bermakna setelah tiket masuk main dengan tesnya sendiri, dan keduanya menyunting submit/land dan cetak biru yang sama
- Tawaran dicetak oleh k2 next pada baris IDLE beserta perintah yang dijalankan mandor bila pemilik setuju, sehingga teks mandor hanya bertambah sekitar 15 kata (anggaran mandor 2.355 dari 2.500, dan 261210153701 menambah perintah backlog). Tes penuh dijalankan di pohon utama pada main, lewat batas waktu tes yang sama, dan dicatat di keadaan papan; perintah itu milik mandor di penjaga peran
- Penolakan pemilik dicatat sebagai kejadian di papan; tawaran muncul lagi hanya setelah tiket berikutnya masuk main
- Hitungan dibaca dari commit merge land di garis induk pertama main, bukan dari waktu di log: waktu log hanya sampai detik dan commit papan di main tidak boleh dihitung sebagai tiket; tiket yang masuk dengan tes penuh dianggap tes penuh yang lulus, sehingga papan lama mulai dari nol
- Tes penuh yang gagal juga menahan tawaran sampai tiket berikutnya masuk main, seperti penolakan: mandor sudah membuat tiket perbaikan, menawarkan ulang hasil yang sama tidak berguna

## Handoff
Tes penuh berkala: board.mjs menghitung tiket yang masuk main sejak tes penuh terakhir yang lulus dari garis commit main (induk pertama, commit merge berjudul nomor tiket); tiket yang masuk dengan tes penuh dihitung sebagai lulus. Setelan full_test_every (bawaan 5, 0 mati). k2 next mencetak tawaran hanya di IDLE; k2 full-test (milik mandor) menjalankan test_command di pohon utama pada main, memegang kunci land, mencatat ke .state/full-tests.jsonl; --declined menahan tawaran sampai tiket berikutnya masuk. Jangan rusak: judul commit land harus tetap diawali nomor tiket, dan k2 next tidak boleh menjalankan tes.

## Review
- 2026-12-10 standard, round 1, at 2b7bfd0: passed.
  1: papan coba (full_test_every 2): tiket ke-1 tanpa tawaran, ke-2 memunculkan 'Full test: 2 tickets ...' dengan kedua nomor di IDLE; saat ada DISPATCH tidak ada tawaran; settings baru berisi full_test_every: 5
  2: k2 next tidak membuat full-tests.jsonl; full-test jalan di pohon utama pada main lewat limitMs yang sama: K2_TEST_TIMEOUT_SECONDS=2 + sleep 30 berhenti 2,4 dtk 'FULL TEST STOPPED'; roles.mjs menolak perintah di luar MAY
  3: full-test lulus di papan coba: 'FULL TEST PASSED ... count is back to 0', catatan exit 0 + commit + tickets di full-tests.jsonl, next sesudahnya tanpa tawaran
  4: full-test gagal (BROKEN): menyebut kedua tiket, 'Last lines: checked [ two.txt ]', perintah k2 new --type bug --related a,b; tak ditawarkan ulang sampai tiket berikut masuk, lalu 3 tiket terhitung
  5: --declined: tawaran hilang, tetap hilang setelah commit tangan di main, muncul lagi setelah tiket berikut masuk (papan coba)
  6: bagian baru di blueprint dan README dibaca; teks mandor (skills/kerjaan2 + commands) 2.493 dari 2.500 kata, dijaga tes anggaran
  7: suite lulus saat submit pada isi yang sama (13c3862239), tidak diulang
  note: tiket yang masuk dengan tes penuh dihitung lulus, terbukti di papan coba (own, full, own -> tanpa tawaran; own berikutnya -> 2 tiket)
  note: di cmd-work.mjs fullTest disisipkan di antara komentar '----- history -----' dan export history; komentar itu kini di atas fullTest (kosmetik)
  note: anggaran mandor tinggal 7 kata; landingsBack membaca log tiap commit land di seluruh sejarah main bila belum ada tes penuh lulus (lambat di papan besar)

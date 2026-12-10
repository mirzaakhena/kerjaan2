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

- [ ] Setelah sejumlah tiket (batas papan, bawaan 5, bisa diubah di setelan papan) masuk main sejak tes penuh terakhir, `k2 next` saat antrean diam menawarkan tes penuh dan menyebut jumlah serta nomor tiket-tiket itu; di bawah batas tidak ada tawaran.
- [ ] Tidak ada tes penuh yang berjalan sendiri: ia hanya jalan lewat satu perintah yang dijalankan mandor setelah pemilik menerima tawaran, pada main, dengan batas waktu tes yang sama.
- [ ] Tes penuh yang lulus mencatat hasilnya, dan hitungan tiket sejak tes penuh terakhir kembali nol.
- [ ] Tes penuh yang gagal menyebut tiket-tiket yang masuk sejak tes penuh terakhir yang lulus dan baris terakhir keluarannya, dan memberi tahu mandor cara membuat satu tiket perbaikan yang tertaut (related) ke tiket-tiket itu.
- [ ] Pemilik yang menolak tawaran tidak ditanya lagi sampai tiket berikutnya masuk main.
- [ ] Cetak biru dan README menjelaskan tes penuh berkala; teks mandor tetap dalam anggaran katanya.
- [ ] Seluruh tes lulus.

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

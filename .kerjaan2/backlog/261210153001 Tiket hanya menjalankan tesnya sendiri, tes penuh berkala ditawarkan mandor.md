---
type: feature
priority: high
lane: standard
blocked_by: []
related: [261210125601, 261209101101]
touches: []
created: 2026-12-10 15:30
---

## Background

Pemilik (10 Desember 2026), dalam brainstorming tiket 261210125601: "Saya
merasa lebih worthed untuk menjalankan test penuh secara berkala daripada
setiap kali merge. Jadi foreman bisa menawarkan kepada user. Mungkin bisa
diberikan batasan jumlah tiket tertentu sehingga bisa mentrigger untuk
mengingatkan. Tapi ini hanya sebatas mengingatkan saja, bukan memaksakan atau
otomatis jalan. Tiket hanya menjalankan test yang terisolasi saja, tidak
menyeluruh. Jika ini diterapkan, tentunya akan mempercepat pekerjaan suatu
tiket." Pemilik ingin "1 tiket bisa jalan under 5 menit".

Berhasil kalau: sebuah tiket diserahkan dan masuk main hanya dengan tes
tiketnya sendiri, dan tes penuh dijalankan bila pemilik menerima tawaran
mandor, yang muncul setelah sejumlah tiket masuk main.

Data (dihitung mandor dari log 12 papan, 10 Desember 2026): sekitar 1.970
jalan tes penuh, sekitar 407 gagal (bercampur: kebanyakan kemungkinan tes
tiket itu sendiri; log tidak mencatat tes mana yang gagal); hanya 7 kali tes
gagal saat merge tanpa konflik git, yaitu tiket yang lulus sendirian rusak
setelah digabung. Di kerjaan2 satu jalan tes penuh sekitar 9 menit, dan satu
tiket bisa menjalankannya 2–3 kali.

Catatan mandor (belum keputusan):
- janji `k2` sekarang, "Nothing enters main but content the tests passed on,
  exactly", berubah menjadi "lulus tes tiketnya sendiri"; perlu dicoret
  resmi di blueprint;
- siapa menentukan tes yang terkait: usulan, worker menyebut perintah tes
  tiketnya saat submit, k2 mencatatnya, reviewer memeriksa bahwa tes itu
  membuktikan Done when;
- bila tes penuh berkala gagal, kerusakan berasal dari tiket yang masuk
  sejak tes penuh terakhir; k2 menyebut daftarnya, mandor membuat satu tiket
  perbaikan yang tertaut ke tiket-tiket itu;
- pemicu pengingat: setelah N tiket masuk main sejak tes penuh terakhir (N
  per papan), sebelum rilis, dan saat papan menganggur; semuanya hanya
  tawaran;
- bersinggungan dengan 261209101101 (tes yang gagal dijalankan lebih dulu).

## Request

## Done when

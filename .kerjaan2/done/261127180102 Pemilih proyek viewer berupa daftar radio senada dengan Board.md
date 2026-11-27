---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: [261127180101]
related: []
touches: [viewer/web/app.js, viewer/web/style.css, README.md, tests/viewer.test.mjs]
created: 2026-11-27 18:01
---

## Background

Di kanan atas viewer, pindah proyek memakai `<select>` bawaan HTML (`viewer/web/app.js`, `#project`; tampil hanya bila ada lebih dari satu papan). Daftar pilihannya digambar browser dan tidak senada dengan Board. Keputusan pemilik (percakapan 27 November 2026): combobox itu diganti tombol yang membuka daftar proyek buatan viewer sendiri, dengan radio button; hanya satu proyek yang aktif, dan rupanya senada dengan Board (warna, huruf, sudut, tema terang dan gelap). Rencana Board gabungan beberapa proyek dibatalkan (261127174102), jadi tidak ada checkbox.

Hal yang harus diperhatikan (bahan, bukan keputusan):
1. Memilih proyek lain membuka `/p/<proyek>/` proyek itu. Apakah tab yang sedang terbuka dibawa, sedangkan laci tiket, filter, dan replay tidak (tiket dan filter milik proyek lama)?
2. Papan bisa banyak (`--depth` sampai 3). Bila daftarnya panjang: bisa di-scroll, dan mungkin perlu kotak cari.
3. Keyboard dan pembaca layar: tombol membuka daftar, panah memindah pilihan, Enter memilih, Escape dan klik di luar menutup; radio group berlabel. Pas di HP. (Keputusan pemilik: tidak ada fitur keyboard untuk daftar ini; tidak dibangun dan tidak dituntut.)
4. Hanya `#project` yang diganti; `<select>` lain di Board (lane, kecepatan replay) tidak termasuk tiket ini.
5. Proyek yang lebih dalam (`--depth`) ditampilkan dengan letaknya, seperti kartu di halaman depan.

## Request

Pindah proyek di viewer memakai tombol di kanan atas yang membuka daftar proyek dengan radio button, buatan viewer sendiri dan senada dengan Board, sebagai ganti combobox bawaan HTML.

## Done when

- [x] Dengan lebih dari satu papan di bawah `--root`, kanan atas viewer menampilkan tombol bernama proyek aktif, bukan `<select>`; dengan satu papan saja tombol itu tidak ada, seperti sekarang.
- [x] Mengeklik tombol membuka daftar semua proyek dengan radio button; proyek aktif tercentang, dan memilih proyek lain membuka halaman proyek itu pada tab yang sedang terbuka (Control room, Board, atau History), tanpa membawa laci tiket, filter, atau replay.
- [x] Tiap baris daftar menampilkan nama proyek, letaknya bila papan itu lebih dalam (seperti kartu di halaman depan), serta lencana 'running' dan 'need you' bila ada; daftar yang panjang bisa di-scroll di dalam dirinya sendiri, tanpa kotak cari.
- [x] Daftar itu tertutup bila diklik di luarnya.
- [x] Rupanya mengikuti token warna dan huruf viewer dalam tema terang dan gelap, dan pas di layar HP tanpa scroll mendatar.
- [x] Daftar proyek selalu mencari ulang papan seperti halaman depan: papan baru dari `k2 init` muncul saat daftar dibuka lagi.
- [x] README menyesuaikan bila menyebut pemilih proyek.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Memilih proyek lain membuka proyek itu dengan: (a) tab yang sedang terbuka ikut dibawa (Board, Control room, atau History), sedangkan laci tiket, filter, dan replay tidak; (b) selalu halaman bawaan /p/<proyek>/ tanpa membawa apa pun. Saya sarankan (a): tab tidak terikat isi proyek, sedangkan tiket dan filter milik proyek lama.
  → Tab ikut, sisanya tidak (Recommended) (owner, 2026-11-27)
- Q2 [answered] Daftar yang panjang (--depth sampai 3): (a) daftar bisa di-scroll dengan tinggi paling banyak kira-kira 60% layar, tanpa kotak cari; (b) ditambah kotak cari yang menyaring nama dan letak saat diketik. Saya sarankan (a): papan pemilik sedikit, dan kotak cari menambah perilaku keyboard yang harus diuji; bisa ditambah kelak.
  → Bisa di-scroll, tanpa kotak cari (Recommended) (owner, 2026-11-27)
- Q3 [answered] Perilaku keyboard: (a) pola menu radio: Enter, Spasi, atau panah bawah pada tombol membuka daftar dan fokus ke proyek aktif; panah atas/bawah (juga Home/End) hanya memindah fokus; Enter atau Spasi memilih dan membuka proyek itu; Escape menutup dan fokus kembali ke tombol; (b) radio bawaan browser: panah langsung memindah pilihan, sehingga tiap tekanan panah langsung membuka proyek lain. Saya sarankan (a): pada (b) tiap tekanan panah memuat halaman baru, jadi daftar tidak bisa dijelajahi dengan keyboard.
  → Tidak usah ada fitur ini. (owner, 2026-11-27)
- Q4 [answered] Isi tiap baris daftar: (a) nama proyek, letaknya bila lebih dalam (seperti kartu halaman depan), serta lencana 'running' dan 'need you' bila ada; (b) nama dan letak saja; (c) nama saja. Saya sarankan (a): datanya sudah dikirim /api/projects, dan lencana itulah alasan utama pindah proyek. Jawaban ini menjadi butir Done when baru.
  → Nama + letak + lencana (Recommended) (owner, 2026-11-27)

## Assumptions
- A1 [confirmed] Saat daftar dibuka, isinya langsung digambar dari daftar terakhir lalu diganti hasil /api/projects yang baru; bila permintaan itu gagal, daftar terakhir tetap tampil tanpa pesan galat.
  Why: loadProjects di app.js sudah begitu di halaman proyek: galat daftar proyek hanya ditampilkan di halaman depan
  If wrong: Tampilkan baris galat kecil di dalam daftar
  Confirmed by owner, 2026-11-27
- A2 [confirmed] Halaman depan / (tanpa proyek) dan halaman Shipyard tetap tanpa pemilih proyek; tombol nama proyek yang panjang dipotong dengan elipsis (lebar paling banyak sama dengan select sekarang, 170px), nama lengkapnya di daftar dan di title.
  Why: Sekarang #project hanya ada di bilah atas halaman proyek, dan .top select dibatasi 170px di style.css
  If wrong: Pasang pemilih di halaman lain, atau ubah batas lebar
  Confirmed by owner, 2026-11-27

## Decisions
- Lane standard: komponen interaktif baru (keyboard, pembaca layar, klik di luar), bukan sekadar rupa; reviewer memeriksa perilakunya
- Menunggu 261127180101: pindah proyek bisa membawa tab (Q1), dan alamat tab itu bergantung pada tab bawaan yang diubah 261127180101; keduanya juga mengubah bilah atas yang sama di app.js
- Lane standard tetap, meski fitur keyboard dibuang (Q3): masih komponen baru yang membawa tab ke alamat proyek lain, mencari ulang papan saat dibuka, dan menutup saat klik di luar; reviewer memeriksa perilaku itu
- Daftar memakai position fixed yang dihitung dari tombol, bukan absolute di bawah tombol: di HP tombol bisa berada di kiri layar setelah bilah atas melipat, dan daftar absolute rata kanan akan terpotong di luar layar.

## Handoff
Pemilih proyek di bilah atas viewer kini tombol #project yang membuka daftar radio (#pick-list, role radiogroup) buatan app.js, bukan <select>. Daftar digambar ulang bersama renderTop dan menjaga posisi scroll-nya; letaknya position fixed dihitung dari tombol supaya pas di HP. Membuka daftar selalu memanggil loadProjects lagi. Memilih proyek lain membuka /p/<proyek>/ dengan ?tab= tab yang terbuka saja (bukan filter, tiket, atau replay). Klik di luar daftar, klik tombol lagi, atau klik proyek aktif menutup daftar. Tidak ada perilaku keyboard khusus (keputusan pemilik Q3). Jangan ubah name='pick-project' atau id #project tanpa menyesuaikan handler change dan click di app.js.

## Review
- 2026-11-27 standard, round 1, at 01ba77b: passed.
  1: Chrome headless pada salinan HEAD: root 20 papan -> #project adalah BUTTON bertuliskan 'alpha', 0 select di .top; root satu papan -> #project dan select sama-sama 0.
  2: 20 baris radio (radiogroup 'Projects'), hanya alpha tercentang. Dari toko ?q&lane&t -> /p/nested-app/; ?tab=control&q&t -> ?tab=control; ?tab=history&q&hide -> ?tab=history; tab History dipilih di halaman -> /p/beta/?tab=history. Laci tidak terbuka.
  3: nested-app menampilkan 'client/nested-app'; toko '1 running 6 need you'; data dipalsukan memberi '2 running 3 need you'. Daftar max 360px, scrollHeight 680, wheel menggulir daftar (300) dan window tetap 0; tanpa kotak cari; scroll terjaga setelah redraw.
  4: Klik di luar (desktop) dan tap di luar (HP 320/375) menutup daftar; klik tombol lagi dan baris proyek aktif juga menutup.
  5: Terang dan gelap: daftar = --panel/--line/--ink, huruf --sans, tombol sama dengan .field lain; HP 320 dan 375: scrollWidth = clientWidth, daftar di dalam layar. Tangkapan layar dilihat.
  6: Papan brand-new dibuat saat halaman terbuka; daftar dibuka lagi -> 21 baris termasuk brand-new. /api/projects 500 -> daftar terakhir tetap, tanpa banner galat.
  7: README sebelumnya tidak menyebut pemilih; paragraf baru di bagian viewer; grep tidak menemukan sebutan select yang tertinggal.
  note: tes baru hanya regex pada sumber app.js, bukan perilaku; tidak menghalangi karena semua butir dibuktikan di browser. Overlay laci tiket menutupi tombol pemilih (perilaku lama). Repo tidak punya skrip/CI lain selain node --test.

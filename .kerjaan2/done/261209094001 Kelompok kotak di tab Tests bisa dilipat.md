---
type: feature
priority: medium
lane: standard
blocked_by: []
related: []
touches: [viewer/web/tests.js, viewer/web/style.css, tests/viewer.test.mjs]
created: 2026-12-09 09:40
---

## Background

Pemilik (9 Desember 2026), dengan tangkapan layar
`/Users/mirza/Desktop/Screenshot 2026-12-09 at 09.38.41.png`: "Ternyata
meskipun sudah dibuat dalam bentuk block-block kecil begini masih cukup banyak
juga dan masih harus di scroll ke bawah. Saya ingin kamu buat bisa di
collapse dong"

Di tangkapan layar itu, tiket 261208054901 sedang menjalankan tes submit:
2.390 tes lulus, 2.291 di antaranya berada di satu kelompok "Outside any
group". Kotak-kotaknya memenuhi laci tiket dan masih harus digulir jauh ke
bawah.

Catatan mandor: hampir semua tes di sana jatuh ke satu kelompok besar (asumsi
bisnis A1 tiket 261208151201: tes di luar describe dikumpulkan dalam satu
kelompok). Melipat per kelompok saja akan menyembunyikan semuanya atau tidak
sama sekali; bentuk lipatannya ditanyakan ke pemilik.

## Request

Di tab Tests pada laci tiket, setiap kelompok kotak bisa dilipat dan
dibuka dengan mengeklik judulnya. Bawaannya terlipat: judul kelompok
menampilkan jumlah tesnya dan satu batang ringkas yang menunjukkan
perbandingan lulus, gagal, dan dilewati, sehingga jalan tes bisa dipantau
tanpa menggulir. Kelompok yang punya tes gagal terbuka sendiri.

## Done when

- [x] Saat tab Tests dibuka, setiap kelompok tampil terlipat: satu baris judul berisi nama kelompok, jumlah tes, dan satu batang ringkas yang panjang tiap warnanya sebanding dengan jumlah tes lulus, gagal, dan dilewati.
- [x] Mengeklik judul kelompok membuka kotak-kotaknya; mengeklik lagi melipatnya.
- [x] Kelompok yang punya tes gagal, atau kelompok yang gagal sendiri, terbuka tanpa diklik.
- [x] Selama kelompok masih berjalan, batang ringkasnya terlihat berjalan (tes yang sedang berjalan ditandai di batang) dan angkanya bertambah tanpa memuat ulang halaman.
- [x] Kelompok yang dibuka atau dilipat pemilik tetap seperti itu saat halaman diperbarui otomatis selagi tes berjalan.
- [x] Panel tes gagal tetap tampil di atas, dan mengeklik tes di sana membuka kelompoknya serta menunjukkan kotaknya.
- [x] Tes viewer membuktikan keadaan terlipat, terbuka, terbuka sendiri karena gagal, dan batang ringkas untuk satu kelompok besar dan beberapa kelompok; seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Pemilik memilih bentuk lipatan A (9 Desember 2026): per kelompok, terlipat sejak awal, judul berisi jumlah dan batang ringkas, kelompok dengan tes gagal terbuka sendiri. Pilihan lain: B terbuka sejak awal, C satu lipatan untuk seluruh area.
- Lane standard: tampilan saja, tetapi reviewer melihatnya di browser; lampu kartu review masuk lewat lane light tanpa pernah dilihat siapa pun
- Keadaan buka/lipat kelompok dicatat hanya saat pembaca mengeklik judulnya, bukan dibaca dari DOM tiap pembaruan: kalau dibaca tiap pembaruan, kelompok yang terlipat sebelum ada tes gagal tidak akan pernah terbuka sendiri.

## Handoff
Setiap kelompok kotak di tab Tests kini <details data-tgroup="kind:indeks">: judulnya nama, jumlah tes selesai, dan batang .tbar (flex-grow per lulus/gagal/dilewati, segmen biru berkedip untuk tes berjalan). Bawaannya terlipat, terbuka sendiri bila ada tes gagal atau kelompoknya gagal. Pilihan pembaca disimpan di TS.groupOpen lewat klik judul, menang atas aturan gagal, dan berlaku untuk satu run: K2Tests.carry (tests.js) menghapusnya saat run lain jenis itu tampil; hasil yang lebih tua dari run terakhir (server sesaat memberinya saat run berakhir) diabaikan. Klik tes di panel Failed membuka kelompoknya. Saat terlipat, data-newest pindah ke summary.

## Review
- 2026-12-09 standard, round 1, at f675eaf: sent back.
  Bug (pilihan buka/lipat terbawa ke run berikutnya): app.js askTests menghapus TS.groupOpen hanya bila 'TS.saw[r.kind] && TS.saw[r.kind] !== r.since', dan TS.saw hanya diisi saat halaman melihat run berjalan. Laci dibuka setelah run selesai lalu run baru mulai: pilihan lama tidak dihapus, kelompok yang dilipat tetap terlipat walau tesnya gagal di run baru. Melanggar baris 3 dan klaim Handoff ('dihapus per jenis run saat run baru dimulai'). Saran: catat run tempat pilihan dibuat (juga run yang sudah selesai) dan hapus groupOpen jenis itu saat run yang terlihat berganti; tambahkan tes untuk kasus ini.
  Bukti: repo coba /tmp/k2-try-261209094001/proj (luar 120, kas 20, laporan 21 dengan 'laporan 11' gagal, impor 30), viewer dari salinan tiket, Chrome headless via CDP. Run selesai -> buka laci -> laporan open=true -> klik judulnya -> open=false -> k2 test 261209101801 (run baru) -> setelah 'laporan 11' gagal: 'test:2:false:19 passed, 1 failed, 1 skipped' (tetap terlipat).
  1: Chrome: tiap kelompok tanpa gagal open=false, judul satu baris (summary 20px) berisi nama, jumlah, .tbar; laporan 19/1/1 -> 235/12/12 px; screenshot: kotak tersembunyi saat terlipat.
  2: Chrome: klik judul 'Outside any group' -> open=true, tetap setelah 2 pembaruan; klik lagi -> open=false, tetap.
  3: GAGAL karena bug di atas. Dalam run yang dilihat sejak berjalan, laporan terbuka sendiri saat 'laporan 11' gagal. Kelompok yang gagal sendiri hanya dibuktikan tes viewer.
  4: Chrome: jumlah 2->18->28->58->78 tanpa muat ulang, label 'one under way' dan segmen .running 8px di ujung batang.
  5: Chrome: kas dibuka dengan klik tetap terbuka beberapa pembaruan; laporan dilipat dengan klik tetap terlipat walau gagal, dalam run yang sama.
  6: Chrome: panel Failed sebelum kelompok; laporan terlipat, klik 'laporan 11' di panel membuka test:2, tdetail di dalam area gulir, tetap setelah pembaruan.
  7: tes baru memeriksa paneHtml untuk 1 kelompok 2000 tes dan 3 kelompok; lulus saat submit (deea6cc858). Catatan: dua assertion terakhir hanya regex atas teks app.js; perilaku klik dibuktikan di Chrome. Tidak ada kasus run baru setelah run yang tidak dilihat berjalan.
  note: tidak ada AGENTS.md; CLAUDE.md tidak dilanggar; tidak ada pemeriksaan lain di repo selain node --test.
- 2026-12-09 standard, round 2, at 5140de8: sent back.
  Bug baru di carry (tests.js): saat run yang dilihat berjalan berakhir, pilihan buka/lipat pembaca terhapus. Penyebab: API /api/p/<proj>/tests/<id> sesaat memberi running=false dengan result run SEBELUMNYA. carry lalu menilai e<at lama> bukan run yang sama (at < since-2000) dan menghapus groupOpen; poll berikutnya e<at baru> menghapus lagi. Ini membantah komentar carry dan assertion 'the run seen running ends: the same run, the choice stays', dan mundur dari ronde 1 (kas tetap terbuka di akhir run).
  Bukti 1, Chrome di /tmp/k2-try-261209094001/proj: kas dibuka dengan klik, open=true selama run; setelah run selesai 'ended': test:1 open=false. Bukti 2, pemantau API 50 ms selama k2 test 261209101801: '0.57 true since=1796792785864' -> '24.82 false at=1796792756000' (result lama) -> '25.04 false at=1796792810000'. Saran: perlakukan result yang lebih tua dari since yang terlihat sebagai belum selesai (abaikan, seperti resultOf dengan sawSince), dan tambahkan kasus tes s<since> -> e<at lama> -> e<at baru> yang mempertahankan pilihan.
  1: tidak diubah sejak f675eaf; dibawa dari ronde 1 dan terlihat lagi di Chrome (batang 19/1/1 -> 235/12/12 px).
  2: tidak diubah; dibawa dari ronde 1, terlihat lagi di Chrome (klik buka/lipat 'Outside any group').
  3: temuan ronde 1 terbukti diperbaiki dengan cara ia gagal: laci dibuka setelah run selesai, laporan dilipat dengan klik, k2 test run baru -> setelah 'laporan 11' gagal 'test:2:true' (terbuka sendiri). Kelompok yang gagal sendiri hanya lewat tes viewer.
  4: dibawa; terlihat lagi di Chrome (3->19->29->58->78, segmen running 8px).
  5: GAGAL: selama run pilihan tetap (kas open=true, laporan dilipat tetap terlipat), tetapi pilihan hilang di pembaruan saat run itu berakhir (lihat bug di atas).
  6: dibawa; terlihat lagi di Chrome (panel Failed di atas, klik 'laporan 11' membuka test:2, detail di area gulir).
  7: tes lulus saat submit (05741dbc50). Kasus carry baru memakai result 'ended(9000)' yang lebih baru dari since; tidak menguji result lama yang muncul sesaat di API, sehingga bug di atas lolos.
- 2026-12-09 standard, round 3, at e52949d: passed.
  1: tidak diubah sejak ronde 1; dibawa, terlihat lagi di Chrome (kelompok terlipat, batang 19/1/1).
  2: tidak diubah; dibawa, terlihat lagi di Chrome (klik buka lalu lipat 'Outside any group', tetap setelah 2 pembaruan).
  3: carry diubah; Chrome: laci dibuka setelah run selesai, laporan dilipat dengan klik, run baru -> setelah 'laporan 11' gagal test:2 open=true. Kelompok yang gagal sendiri hanya lewat tes viewer.
  4: dibawa; terlihat lagi di Chrome (8->37->137 tes, segmen running).
  5: temuan ronde 2 dibuktikan ulang: Chrome, kas dibuka dengan klik tetap open=true sampai run berakhir; pemantau API menangkap hasil lama sesaat (28.31 -> 28.59); urutan itu dimasukkan ke K2Tests.carry salinan: pilihan tetap, hilang saat run berikutnya mulai.
  6: dibawa; terlihat lagi di Chrome (panel Failed di atas, klik 'laporan 11' membuka test:2, detail di area gulir).
  7: tes lulus saat submit (942602cd97); kini ada kasus hasil lama sesaat setelah run terlihat berjalan.
  note: perubahan jam header (merge main, 261209101601) bukan bagian tiket ini. Tidak ada AGENTS.md; tidak ada pemeriksaan lain selain node --test.

## Follow-ups
- F1 [ticketed] Panel tes gagal yang dilipat tetap terlipat di jalan tes berikutnya
  → 261209120401

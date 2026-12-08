# Audit kemampuan kerjaan2 berdasarkan pemakaian nyata

Tiket 261208081901, 8 Desember 2026. Bahan keputusan pemilik sebelum kerjaan2
diterbitkan dan diganti namanya. Audit ini **tidak mengubah perilaku apa pun**:
setiap rekomendasi baru berlaku setelah pemilik memutuskannya, lewat tiket
tersendiri.

Laporan ini bisa dibaca tanpa membuka kode. Nama berkas dan perintah disebut
hanya supaya bisa dicari bila perlu.

---

## 1. Ringkasan

kerjaan2 dipakai di 13 papan selama empat minggu (11 November sampai 8
Desember 2026). Setelah salinan papan dibuang, ada **665 tiket yang masuk
main**, 915 tiket seluruhnya, dan 16.679 catatan langkah [A1, A2, A3]. Tiket audit
ini sendiri tidak dihitung.

Yang **terbukti berguna**, dengan angka:

- **Reviewer terpisah.** 87 dari 556 tiket yang ditinjau (15,6%) dikembalikan
  sekurangnya sekali [C3], dan penolakannya berisi cacat nyata: saldo Mitra yang
  salah hitung, teks lama yang bertentangan dengan keputusan pemilik, aturan
  yang dikerjakan berlawanan dengan jawaban pemilik.
- **Uji penuh sebelum tinjauan.** Pekerja menjalankan uji penuh 1.477 kali
  (saat menyerahkan atau lewat `k2 test`); 322 merah [D1], dan tiket tidak bisa
  diserahkan selama ujinya merah.
- **Uji ulang saat merge.** 6 kali keadaan tergabung ternyata merah dan tidak
  masuk main [D3].
- **Planner bertanya di depan.** 767 pertanyaan menahan dijawab sebelum kerja
  mulai; pekerja hanya perlu 8 pertanyaan menahan selama 665 tiket [E1].
- **Saran tindak lanjut.** 183 dari 255 (72%) menjadi tiket sungguhan [B1].
- **Penjaga peran.** 72 kali menolak perintah yang bukan hak agen, termasuk 22
  kali perencana mencoba mengonfirmasi asumsi atas nama pemilik [M-refused,
  M-force, M-notYours, M-refused-commands].

Yang **bermasalah atau berlebihan**:

- **Konfirmasi asumsi menjadi stempel.** 1.628 asumsi tercatat; 85% konfirmasi
  diberikan berborongan (lima atau lebih dalam semenit), 656 tidak pernah
  dilihat, dan hanya 39 (2,4%) yang dibatalkan [F1, F2, B1].
- **Pemeriksaan tangan jarang ditagih.** 228 diminta, 66 dijawab (29%). Padahal
  8 dari 66 itu gagal [G1]: pemeriksaan yang dijawab memang menemukan masalah.
- **Kerja paralel dibayar dengan menunggu.** Semua 13 papan memakai kunci uji
  bersama [I]; 311 dari 1.349 transkrip agen (23%) memuat pesan menunggu kunci uji
  [M1, M-testLockWait].
  Dua dari empat kejadian nyata di Background berakar di sini.
- **Tinjauan atas integrasi tidak pernah menolak.** 76 dari 76 lolos [C5], padahal
  setiap integrasi mengirim pekerja dan reviewer lagi.
- **Pelajaran antartiket di luar anggaran kata.** Sampai 1.549 kata dicetak
  utuh ke setiap pekerja dan perencana [I], hampir dua kali teks peran pekerja
  sendiri (788 kata [J-step]). Sementara itu anggaran yang dijaga uji tinggal
  6 kata [J-total].
- **Beberapa kemampuan tidak pernah dipakai atau tidak memutuskan apa pun:**
  `strict_paths`, `worktree_teardown`, `parallel_tests: true` [I], label tiket,
  penahanan merge (0 kali), `k2 accept` (0 kali tercatat) [D4], `k2 go` (1
  kali) [N-main].

Daftar keputusan untuk pemilik ada di bagian 7, diurutkan dari yang paling
berdampak.

---

## 2. Bahan dan cara menghitung

### Papan

Ketiga belas papan di `/Users/mirza/Workspace`: bot-squad, infinite-coridor,
k2-akunting, kerjaan2, mirbot/bot-squad, nukitu, nukitu-2612031930,
nukitu-flutter-sumber, nukitu-old3, nukitu-old4, pencatat-keuangan,
scenario-explorer-old, skeleto. Semuanya hanya dibaca.

**Dua papan adalah salinan papan lain.** `mirbot/bot-squad` berbagi 48 ID tiket
dengan `bot-squad`, dan `nukitu-flutter-sumber` berbagi 106 ID dengan `nukitu`;
jejak yang satu adalah awal dari jejak yang lain. Kalau dihitung dua kali,
semua angka membengkak sekitar 20%. Laporan ini menghitung setiap tiket sekali,
dari jejaknya yang paling panjang. Itu sebabnya angkanya lebih kecil dari
hitungan kasar di tiket:

| Yang dihitung | Hitungan kasar (tiket) | Mentah, salinan ikut | Setelah salinan dibuang |
|---|---|---|---|
| Tiket masuk main | sekitar 800 | 799 | **665** |
| Catatan langkah | sekitar 24.000 | 20.082 | **16.679** |
| Asumsi: tercatat / dikonfirmasi / dibatalkan | 1.973 / 1.038 / 42 | 1.973 / 1.038 / 42 | **1.628 / 934 / 39** |
| Cek manual: diminta / dijawab | 267 / 80 | 267 / 80 | **228 / 66** |
| Putusan reviewer / penolakan | 925 / 148 | 926 / 148 | **736 / 100** (76 di antaranya putusan integrasi, semuanya lolos) |

Angka 24.000 tidak ditemukan; hitungan mentah semua berkas jejak 20.082 baris [A1].

### Cara menghitung ulang

Setiap angka di laporan ini diberi label dalam kurung siku, misalnya **[C3]**.
Label itu adalah awal baris keluaran skrip `docs/audit/hitung.mjs`:

```
node docs/audit/hitung.mjs
```

Skrip itu hanya membaca: berkas tiket dan jejak (`.kerjaan2/log/*.jsonl`) di
ketiga belas papan, transkrip Claude Code di `~/.claude/projects`, dan teks
serta kode di repo ini. Keluaran yang dipakai laporan ini disimpan di
`docs/audit/hasil-2026-12-08.txt`; papan terus berjalan, jadi hitungan hari lain
sedikit berbeda.

Sumber tiap jenis angka:

| Label | Sumber | Cara |
|---|---|---|
| A, C1–C6, D, E, F, G, H | jejak mesin | jumlah kejadian per jenis (`event`), setelah salinan dibuang; peran dari kolom `by` |
| B, C7 | berkas tiket | bagian bertipe (`- A1 [unseen]` dan seterusnya), front matter, isi `Decisions`, `Handoff`, dan `Review` |
| I | `settings.yml` dan `lessons.md` tiap papan | nilai apa adanya; pelajaran = baris yang diawali `- ` |
| J, K, L | repo ini | jumlah kata teks agen; jumlah baris tiap berkas dan tiap fungsi di `core/` |
| M | transkrip Claude Code | pesan alat (bukan tulisan agen) yang memuat teks tertentu, satu kali per pesan |
| N | transkrip Claude Code | panggilan Bash yang menyebut `k2 <perintah>`, satu kali per panggilan |
| O | jejak dan berkas tiket | hal yang menunggu pemilik, dibagi jumlah tiket yang masuk main |

Persentase dan angka "per tiket" di laporan dihitung dari dua angka berlabel
yang disebut di sampingnya. Tiket audit ini sendiri (261208081901) dan
transkrip sesi audit ini (yang menyebut skrip hitung) tidak ikut dihitung,
karena isinya mengutip teks yang dihitung [M1].

### Batas bahan

- **Yang tidak tercatat di jejak.** `k2 decide`, `k2 handoff`, `k2 learn`,
  `k2 followup` (saat ditulis), `k2 go`, `k2 doctor`, `k2 view`, dan pembacaan
  seperti `k2 next` tidak meninggalkan kejadian. Pemakaiannya dihitung dari
  isi tiket (B) atau dari transkrip (N).
- **Transkrip tidak lengkap.** Ada untuk 11 folder proyek; nukitu-old4,
  nukitu-flutter-sumber, dan scenario-explorer-old tidak punya folder transkrip
  dengan nama itu. Angka M dan N adalah batas bawah.
- **Viewer tidak meninggalkan jejak.** Berapa kali halaman dibuka tidak bisa
  dihitung; yang ada hanya berapa kali `k2 view` dijalankan (20 kali dari sesi
  utama [N-main]).
- **Waktu pemilik tidak tercatat langsung.** Biaya perhatian pemilik diukur
  dengan banyaknya hal yang menunggu keputusannya per tiket.
- **"Mengubah hasil"** berarti ada kejadian yang membuat tiket berbelok: ditolak,
  dikembalikan, dibatalkan, ditahan, gagal. Kemampuan yang tidak pernah
  membelokkan tiket bisa tetap berguna sebagai pencegah; laporan menyebutnya.

---

## 3. Tabel ringkas

Seperti tabel pembuka blueprint, tetapi untuk kerjaan2 sendiri.

| # | Yang terjadi | Angka | Usulan |
|---|---|---|---|
| 1 | Asumsi dikonfirmasi berborongan, tanpa dibaca | 85% konfirmasi dalam borongan [F2]; 656 tak pernah dilihat [B1]; 2,4% dibatalkan [F1] | Asumsi tidak lagi menunggu konfirmasi (K7) |
| 2 | Pemeriksaan tangan menumpuk | 66 dari 228 dijawab [G1] | Hanya bila pemilik memintanya saat merencanakan (K8) |
| 3 | Agen menunggu kunci uji | 23% transkrip agen [M-testLockWait]; dua kejadian nyata | Serial bawaan; paralel hanya bila uji terisolasi (K1) |
| 4 | `k2 next` menyuruh membangunkan agen yang masih menunggu | 99 baris RESUME yang menyebut 44 agen [M-endedWithoutHandover, M-resumed-agents]; 321 penolakan berhenti [M-stopBlocked]; hanya 19 agen pernah dilepas [M-resumed-agents] | Papan tahu uji yang masih berjalan (K2) |
| 5 | Tinjauan integrasi selalu lolos | 76 dari 76 [C5] | Uji hijau cukup; reviewer hanya untuk konflik yang diubah tangan (K6) |
| 6 | Pelajaran dicetak utuh, di luar anggaran | 1.298–1.549 kata di empat papan terbesar [I]; 615 kali `k2 learn` [N-agent], hanya 60 baris terakhir disimpan | Pelajaran dibatasi kata dan dirapikan perencana (K4) |
| 7 | Anggaran kata habis | 6.244 dari 6.250 [J-total] | Anggaran per brief, bukan per folder (K5) |
| 8 | Setelan dan field yang tak pernah dipakai | `strict_paths` kosong di 13 papan, `worktree_teardown` kosong di 13 papan [I]; label tak dibaca kode | Dibuang sebelum terbit (K12) |

---

## 4. Daftar kemampuan

Setiap kemampuan diberi kode tebal (mis. **R1**) supaya bisa dirujuk; kode
itu bukan label angka dalam kurung siku (mis. [H1]), yang selalu menunjuk
baris keluaran skrip hitung. Setiap entri:
gunanya, biayanya, pemakaiannya di 13 papan, apakah pernah mengubah hasil, dan
rekomendasinya. Biaya kata adalah kata yang dibaca agen (dihitung dari teks di
`skills/`, `roles/`, `agents/` [J]); biaya baris adalah baris kode di `core/`
atau `viewer/` [K, L].

Rekomendasi memakai tiga kata: **pertahankan**, **sederhanakan**, **buang**.

### 4.1 Papan dan tiket

**P1. Papan berkas markdown, status sebagai folder** (backlog, todo,
in_progress, review, done, cancel)
- Guna: satu fakta satu tempat; papan bisa dibaca tanpa alat apa pun.
- Biaya: inti `core/board.mjs` (420 baris) dan `core/ticket.mjs` (215 baris)
  [K].
- Pemakaian: semua 915 tiket [A2]. Kolom `review` berisi 0 tiket pada saat
  audit; yang lolos langsung mendarat (median 17 menit dari mulai sampai
  masuk main [H3]).
- Mengubah hasil: dasar dari segalanya.
- Rekomendasi: **pertahankan**.

**P2. Kontrak tiket** (`Background`, `Request`, `Done when`, `Out of scope`,
`How to reproduce`)
- Guna: tujuan yang bisa diperiksa orang awam; dasar kerja pekerja dan
  reviewer.
- Biaya: diisi mandor atau perencana; median 6 butir `Done when` per tiket
  [B5].
- Pemakaian: 5.441 butir `Done when`; `Out of scope` di 516 dari 915 tiket;
  `How to reproduce` di 54 tiket (ada 81 tiket bug) [B5, B8, B9].
- Mengubah hasil: ya. Reviewer menilai dan menolak per butir `Done when`
  (contoh di R3).
- Rekomendasi: **pertahankan**.

**P3. Field front matter**

| Field | Guna | Pemakaian [B7, B8] | Dipakai kode? | Rekomendasi |
|---|---|---|---|---|
| `type` | bug, feature, task | 490 / 344 / 81 | Tidak memutuskan apa pun selain teks bantuan | Pertahankan (murah, membantu manusia) |
| `priority` | urutan todo di luar antrean | high 296, medium 481, low 138 | Hanya mengurutkan tiket yang tidak ada di `queue.yml` | Sederhanakan: antrean sudah menentukan urutan; bisa dibuang bersama butir K12 |
| `lane` | berat proses | lihat R5 | Ya | Pertahankan |
| `solo` | tiket fondasi berjalan sendirian | 56 tiket | Ya | Pertahankan |
| `blocked_by` | menunggu hasil tiket lain | 518 tiket | Ya | Pertahankan |
| `touches` | perkiraan berkas | 753 tiket | Hanya dicetak untuk perencana | Sederhanakan (lihat K1) |
| `related` | tiket terkait | 490 tiket | Hanya saran perintah tindak lanjut | Pertahankan (murah) |
| `labels` | label bebas | 180 tiket | **Tidak dibaca kode mana pun** | **Buang** |

**P4. Zona catatan bertipe** (ditulis `k2` saja): dibahas per jenis di 4.3.

**P5. `k2 quick`** (tiket `light` langsung ke todo)
- Pemakaian: 42 tiket dibuat langsung di todo [H2]; 20 panggilan di sesi
  utama [N-main].
- Mengubah hasil: menggantikan mode "tanpa tiket" kerjaan lama.
- Masalah tercatat: tiket cepat melewati perencana, jadi pertimbangan paralel
  jatuh ke mandor tanpa panduan (tiket backlog 261127131301 butir 4).
- Rekomendasi: **pertahankan**; ikut keputusan K1.

### 4.2 Peran

**R1. Mandor** (sesi utama; `skills/kerjaan2/SKILL.md`, 2.089 kata, ditambah
`explaining.md` 223 kata [J])
- Guna: satu-satunya yang bicara dengan pemilik; menjalankan `k2 next`.
- Biaya: kata terbesar dari semua teks agen; dibaca sekali per sesi dan setelah
  ringkasan konteks.
- Pemakaian: `k2 next` 2.323 kali, `k2 agent` 1.210 kali, `k2 land` 456 kali,
  `k2 start` 357 kali [N-main].
- Mengubah hasil: ya; tanpa mandor tidak ada yang berjalan.
- Catatan: **`k2 agent` dijalankan 1.210 kali dengan tangan**, padahal hook yang
  sama sudah mencatatnya (H2); skill sendiri menyebut dua kali itu "harmless".
  Setiap baris itu dibayar dengan kata di skill dan satu panggilan alat.
- Rekomendasi: **sederhanakan**. Langkah `k2 agent` dalam tabel loop hanya
  untuk lingkungan tanpa hook (K9).

**R2. Pekerja** (`roles/worker.md`; yang dibaca pada langkah pertama tiket
standard: 788 kata [J-step], ditambah pelajaran, lihat N9)
- Pemakaian: 699 kiriman pertama, 101 kiriman perbaikan, 154 kiriman integrasi
  (pekerja dan reviewer), 25 kiriman setelah kontrak diubah [C6].
- Rekomendasi: **pertahankan**; perhatikan K2 dan K4.

**R3. Reviewer terpisah** (`roles/reviewer.md`; pada ronde pertama tiket
standard 806 kata [J-step])
- Guna: mata kedua yang menjalankan sendiri bukti setiap butir.
- Biaya: 745 kiriman reviewer [C6]; satu putaran agen per tiket standard dan
  strict.
- Pemakaian: 660 putusan biasa, 100 penolakan [C1]. Dari 556 tiket yang
  ditinjau lalu masuk main, 87 (15,6%) pernah dikembalikan [C3]. Dari semua
  tiket yang pernah ditolak, 79 ditolak sekali, 6 dua kali, 3 tiga kali.
- Mengubah hasil: **ya, dan isinya cacat nyata.** Contoh:
  - nukitu 261205063401 (strict, ronde 1): saldo Mitra yang dihitung backend
    berbeda dari jumlah gerakan uang (2.700.000 lawan 4.200.000) karena
    penarikan di data awal tidak tercatat sebagai gerakan; uji penjaganya buta
    karena membandingkan dengan angka yang salah.
  - nukitu-2612031930 261125191504: layar Jadwal Mitra menampilkan dua kalimat
    yang saling bertentangan, satu dari aturan lama, dilihat di Chromium 390
    piksel.
  - skeleto 261120135802: penempatan aturan baru berlawanan dengan jawaban
    pemilik atas pertanyaan tiket sebelumnya.
- Rekomendasi: **pertahankan**. Tingkat penolakannya dua kali kerjaan lama
  ("hanya ±7% pernah ditolak", tabel pembuka blueprint baris 5), sesuai
  keputusan pemilik no. 7 yang memperluas alasan menolak.

**R4. Perencana** (`roles/planner.md`, 1.046 kata [J-step], ditambah
pelajaran)
- Guna: menutup celah sebelum tiket masuk todo, memecah tiket, menentukan
  jalur dan ketergantungan.
- Biaya: 767 pertanyaan menahan untuk pemilik, rata-rata 1,15 per tiket yang
  masuk main [O1], tetapi sangat berbeda per papan: k2-akunting 0, nukitu 0,25,
  skeleto 1,1, nukitu-old4 4,9, scenario-explorer-old 5,3 [E3]. Perencana juga
  menulis 553 asumsi [F1], padahal perannya membatasi asumsi pada "yang sudah
  diputuskan konvensi proyek".
- Mengubah hasil: ya. Pekerja hanya mengajukan 8 pertanyaan menahan selama 665
  tiket [E1]; di kerjaan lama satu keraguan menghentikan seluruh rantai.
- Masalah tercatat: 22 kali perencana mencoba `k2 confirm` dan 6 kali
  `k2 overturn` (hak pemilik), 14 kali `k2 doctor` [M-refused-commands].
- Rekomendasi: **pertahankan**; masukan pialang untuk perencana sedang
  ditangani tiket backlog 261208074402.

**R5. Tiga jalur** (`light`, `standard`, `strict`)
- Guna: proses sebanding risiko.
- Biaya: blok khusus strict (83 kata pekerja, 73 kata reviewer [J]); pembeda jalur
  di `submit` dan `next`.
- Pemakaian: dari 665 tiket yang masuk main: light 109, standard 423, strict
  133 [B2]. Perencana menulis alasan jalur 589 kali [B6]. Jalur naik sendiri
  12 kali, semuanya karena tiket `light` mengubah lebih dari 8 berkas [B3].
  **`strict_paths` kosong di ketiga belas papan** [I], jadi jalur tidak pernah
  naik ke strict sendiri.
- Mengubah hasil:
  - `light`: 109 tiket tanpa reviewer; tidak ada data apakah ada yang kemudian
    rusak (tiket bug tidak menunjuk tiket asalnya).
  - `strict`: tingkat penolakannya **sama dengan standard** (15,8% lawan
    15,6% [C4]), dan penolakan yang menyebut uji tetap hijau setelah kode
    dirusak sama jarangnya: 2 dari 21 di strict, 2 dari 79 di standard [C7].
    Bukti "Red-proof" pekerja ada di semua 133 tiket strict [B4]. Data ini
    tidak menunjukkan strict menghasilkan sesuatu yang lain; yang tidak
    terukur adalah uji lemah yang sudah diperbaiki pekerja sebelum diserahkan.
- Rekomendasi: **sederhanakan** bagian `strict_paths` (tidak pernah diisi;
  K12). Jalur strict sendiri: keputusan pemilik (K14).

### 4.3 Catatan bertipe

**N1. Pertanyaan** (`k2 ask`, `--blocking`, `k2 answer`, `--agrees`/`--differs`)
- Pemakaian: 848 pertanyaan; perencana 767 menahan, pekerja 63 biasa dan 8
  menahan [E1]. 808 jawaban; 9 jawaban diubah kemudian.
- Mengubah hasil: ya. Dari 34 jawaban atas pekerjaan yang sudah dibangun dan
  ditahan, **7 berbeda dari pilihan pekerja** [E2] dan tiketnya kembali; misalnya
  nukitu 261205055401 dan nukitu-2612031930 261128203901 [G2].
- Rekomendasi: **pertahankan**.

**N2. Asumsi** (`k2 assume`, `confirm`, `overturn`)
- Guna: pekerja tidak berhenti menunggu; pilihannya terlihat dan bisa dibatalkan.
- Biaya: satu perintah per asumsi bagi agen; satu butir kotak masuk per asumsi
  bagi pemilik. 1.628 asumsi untuk 665 tiket, 2,45 per tiket [F1, O1].
- Pemakaian: 934 dikonfirmasi, 39 dibatalkan (2,4%), 656 masih `unseen` [B1].
  **790 dari 934 konfirmasi (85%) diberikan dalam borongan**, lima atau lebih
  pada menit yang sama di papan yang sama [F2]; median 1,5 jam setelah asumsi
  ditulis [F3]. `k2 confirm` dijalankan 99 kali dari sesi utama [N-main].
- Mengubah hasil: ya, tetapi jarang: 39 asumsi dibatalkan dan masing-masing
  meninggalkan tindak lanjut.
- Rekomendasi: **sederhanakan** (keputusan K7). Mencatat asumsi tetap berguna
  untuk reviewer dan sejarah; yang tidak bekerja adalah **menunggu konfirmasi**.

**N3. Keputusan** (`k2 decide`)
- Pemakaian: 2.314 baris; 589 di antaranya alasan jalur dari perencana [B6];
  sisanya alasan solo atau menunggu, bukti Red-proof, dan keputusan teknis.
- Mengubah hasil: tidak langsung; dibaca reviewer dan pekerja berikutnya.
- Rekomendasi: **pertahankan**.

**N4. Bukti butir** (`k2 check`, `void`, `uncheck`)
- Pemakaian: 4.152 centang dengan bukti [A4]; `void` 2 kali, `uncheck` 2 kali
  [H1].
- Mengubah hasil: centang adalah klaim yang diuji reviewer; gerbang `light`
  bergantung padanya.
- Rekomendasi: **pertahankan** `check`. `void` dan `uncheck` jarang, tetapi
  murah (23 dan 9 baris [L]) dan menutup celah nyata; pertahankan.

**N5. Pemeriksaan tangan** (butir `(owner)`, `k2 manual`)
- Guna: yang hanya bisa dilihat manusia (rupa di HP) tidak hilang.
- Biaya: 285 butir `(owner)` di kontrak [B5]; satu butir kotak masuk per
  pemeriksaan.
- Pemakaian: 228 diminta, **66 dijawab (29%)**, 162 masih menunggu [G1, B1].
- Mengubah hasil: ya, saat dijawab: **8 dari 66 gagal (12%)**, misalnya
  skeleto 261201133005 dan empat tiket nukitu-old4 [G1].
- Rekomendasi: **sederhanakan** (keputusan K8). Pemeriksaan yang dijawab
  menemukan masalah, tetapi tumpukan yang tak dijawab membuat kotak masuk tidak
  lagi berarti.

**N6. Serah-terima** (`k2 handoff`)
- Pemakaian: 667 serah-terima, median 85 kata [B6]; dibaca di 75 integrasi
  [C5] dan di daftar "baru mendarat" perencana.
- Rekomendasi: **pertahankan**. Murah dan menjadi bahan satu-satunya saat
  konflik.

**N7. Catatan tinjauan** (`## Review`): ditulis `k2 verdict`; contoh di R3.
Rekomendasi: **pertahankan**.

**N8. Saran tindak lanjut** (`k2 followup`)
- Pemakaian: 255 saran; **183 menjadi tiket (72%)**, 17 ditolak, 55 terbuka
  [B1]. Pekerja mencoba menulisnya 6 kali dan ditolak karena hanya reviewer yang
  boleh [M-refused-commands].
- Mengubah hasil: ya; tujuh dari sepuluh saran menjadi tiket sungguhan.
- Rekomendasi: **pertahankan**.

**N9. Pelajaran antartiket** (`k2 learn`, `lessons.md`)
- Guna: jebakan proyek diturunkan ke tiket berikutnya.
- Biaya: **dicetak utuh** di brief setiap pekerja dan perencana. Di empat papan
  terbesar isinya 1.298 sampai 1.549 kata (skeleto 1.298, bot-squad 1.410,
  nukitu dan nukitu-2612031930 masing-masing 1.549) [I], lebih panjang dari
  teks peran pekerja itu sendiri (788 kata [J-step]). Pelajaran
  **tidak dihitung dalam anggaran kata**.
- Pemakaian: `k2 learn` dijalankan 615 kali oleh agen [N-agent]; papan hanya
  menyimpan 60 baris terakhir; keempat papan nukitu sudah penuh (60 baris,
  bot-squad 57) dan pelajaran lama terbuang tanpa dipilih [I]. Blueprint
  menyebut brief mencetak "pelajaran proyek yang cocok", tetapi kode mencetak
  semuanya. Contoh nyata: brief audit ini sendiri berisi 11 pelajaran tentang
  galangan 3D [I-kerjaan2-yard] yang tidak ada hubungannya dengan tiketnya.
- Rekomendasi: **sederhanakan** (keputusan K4).

### 4.4 Gerbang

**G1. Uji penuh saat `k2 submit`** (pada keadaan tergabung dengan main)
- Pemakaian: 1.477 jalan uji penuh oleh pekerja, saat `k2 submit` atau lewat
  `k2 test` (jejak tidak membedakan keduanya), **322 merah** [D1]; 144 tiket
  pernah punya jalan uji merah [D3]; total 32,6 jam uji, median 28 detik,
  terlama 7.064 detik [D2].
- Mengubah hasil: ya, paling sering dari semua gerbang.
- Rekomendasi: **pertahankan**.

**G2. Sidik jari isi dan uji ulang saat `k2 land`**
- Guna: yang masuk main persis isi yang ujinya lulus.
- Biaya: `land` 158 baris, bagian terbesar `core/` [L].
- Pemakaian: 74 jalan uji saat merge, **6 merah** [D3]: keadaan tergabung yang
  rusak tidak masuk main. Penahanan merge karena isi berbeda dari sidik jari:
  **0 kali** [D4].
- Rekomendasi: **pertahankan**. Bagian sidik jari belum pernah menembak, tetapi
  ia penjamin yang murah dijalankan.

**G3. Segel kontrak dan `k2 amend`**
- Pemakaian: 29 perubahan kontrak disahkan pemilik [H1], 25 kiriman pekerja
  karena itu [C6].
- Mengubah hasil: ya; perubahan di tengah jalan selalu lewat pemilik.
- Rekomendasi: **pertahankan**.

**G4. Gerbang `light`** (bukti per butir, `Handoff`, tak ada pertanyaan
menahan) dan **naik jalur otomatis**: lihat R5. Rekomendasi: **pertahankan**
gerbangnya, buang `strict_paths` atau isi saat init.

**G5. Red-proof wajib di strict**: 133 dari 133 tiket strict [B4]. Reviewer
strict yang merusak ulang kode menolak karena uji tetap hijau hanya 2 kali
[C7]. Rekomendasi: keputusan pemilik (K14).

**G6. Putusan hanya dari reviewer yang dikirim; satu catatan per butir;
penolakan ketiga ke pemilik**
- Pemakaian: 3 tiket ditolak tiga kali [C3]; putusan yang ditolak gerbang
  tidak tercatat di jejak, jadi berapa kali gerbang ini menahan tidak
  terukur. Rekomendasi: **pertahankan** (murah, menahan kekeliruan).

**G7. `k2 accept`** (pemilik menerima tanpa reviewer)
- Pemakaian: **0 kali tercatat** [D4]; 1 panggilan dari sesi utama [N-main].
- Rekomendasi: **pertahankan** sebagai jalan keluar pemilik (23 baris [L]), tetapi
  bisa dikeluarkan dari teks skill bila anggaran perlu ruang.

### 4.5 Kerja paralel

**W1. Worktree per tiket** (selalu, juga saat hanya satu tiket)
- Pemakaian: 668 tiket dimulai [A4]; `worktree_setup` diisi di 10 dari 13
  papan [I].
- Rekomendasi: **pertahankan**. Satu cara kerja; papan utama tidak tersentuh.

**W2. Antrean merge bergiliran dan mode integrasi**
- Pemakaian: 75 tiket (11%) harus membawa main masuk: 70 karena konflik, 6
  karena uji merah setelah digabung [C5]. 154 kiriman agen untuk integrasi
  [C6]. **Semua 76 tinjauan integrasi lolos** [C5].
- Mengubah hasil: integrasinya ya; tinjauan atas integrasinya tidak pernah.
- Rekomendasi: **sederhanakan** (keputusan K6).

**W3. Kunci uji bersama** (`parallel_tests: false`) **dan `max_parallel`**
- Guna: uji di worktree berbeda tidak berebut port atau data.
- Pemakaian: `parallel_tests` **false di 13 dari 13 papan**; `max_parallel` 3 di
  12 papan dan 2 di satu [I]. Pesan menunggu kunci uji muncul 986 kali di 311
  dari 1.349 transkrip agen (23%) [M1, M-testLockWait]. Separuh tiket hanya butuh 17
  menit dari mulai sampai masuk main [H3]; menunggu kunci uji beberapa menit
  sudah berarti bagian besar dari waktu itu.
- Mengubah hasil: menyebabkan dua dari empat kejadian di Background (bagian 5).
- Rekomendasi: **sederhanakan** (keputusan K1).

**W4. `solo`, `blocked_by`, `touches`**: lihat P3. `touches` diisi di 753
tiket tetapi tidak menahan apa pun; tiket backlog 261127131301 mencatat dua
tiket yang berjalan bersama di berkas yang sama dan harus diintegrasikan ulang.
Rekomendasi: ikut K1.

**W5. Jeda antrean (`--pause-before`, `k2 go`)**
- Pemakaian: 3 tanda jeda tersisa di `queue.yml` (infinite-coridor 2,
  nukitu-old4 1) [I]; `k2 go` 1 kali [N-main].
- Rekomendasi: **pertahankan** (9 baris [L]), keluarkan dari teks skill bila perlu
  ruang.

### 4.6 Hook

**H1. Awal sesi** (`SessionStart`): menyuntikkan keadaan papan. Tidak
meninggalkan jejak, jadi pemakaian tidak terukur. Biaya 25 baris [L].
Rekomendasi: **pertahankan**; prinsip "keadaan di disk" bergantung padanya.

**H2. Pencatat agen** (`PostToolUse` pada Agent dan SendMessage)
- Pemakaian: 1.646 kejadian `agent` [A4]. Mandor tetap menjalankan `k2 agent`
  1.210 kali dengan tangan [N-main].
- Rekomendasi: **pertahankan** hook-nya; **sederhanakan** teks mandor (K9).

**H3. Penjaga peran** (`PreToolUse` pada Bash, ditambah pemeriksaan proses
induk sejak tiket 261208074401)
- Pemakaian: menolak 62 perintah yang bukan hak peran, 5 `--force`, dan 5
  tulisan ke tiket milik agen lain [M-refused, M-force, M-notYours]. Yang
  ditolak paling sering: perencana `confirm` 22, `doctor` 14, `overturn` 6;
  pekerja `followup` 6 [M-refused-commands].
- Mengubah hasil: ya; tanpanya perencana mengonfirmasi asumsi atas nama
  pemilik. Tetap pernah bocor (kejadian 3 di bagian 5).
- Rekomendasi: **pertahankan**. Pekerja mungkin perlu hak menulis tindak
  lanjut (K13).

**H4. Penahan berhenti** (`SubagentStop`: menolak sekali bila pekerja belum
menyerahkan)
- Pemakaian: 321 penolakan di 121 transkrip agen [M-stopBlocked].
- Mengubah hasil: tidak terukur berapa pekerja yang lalu menyerahkan karena
  ditolak. Yang terukur adalah efek sampingnya: agen yang berhenti sebentar
  untuk menunggu uji latarnya ditolak, lalu ditandai berakhir, lalu `k2 next`
  menyuruh membangunkannya (kejadian 2).
- Rekomendasi: **sederhanakan** (keputusan K2).

### 4.7 Perintah `k2`

Pemakaian dihitung dari panggilan Bash di transkrip [N-main, N-agent]; baris
kode dari fungsi perintahnya [L].

| Perintah | Sesi utama | Agen | Baris | Rekomendasi |
|---|---|---|---|---|
| `next` | 2.323 | 7 | 131 | Pertahankan |
| `agent` | 1.210 | 2 | 25 | Pertahankan perintahnya; buang dari loop mandor (K9) |
| `land` | 456 | 3 | 158 | Pertahankan |
| `start` | 357 | 5 | 73 | Pertahankan |
| `commit-board` | 239 | 113 | 13 | Pertahankan |
| `inbox` | 188 | 10 | 40 | Pertahankan |
| `new` | 149 | 85 | 32 | Pertahankan |
| `status` | 111 | 26 | 28 | Pertahankan |
| `confirm`, `overturn` | 99, 23 | 16, 5 | 27 | Sederhanakan (K7) |
| `move` | 75 | 102 | 30 | Pertahankan |
| `answer` | 72 | 56 | 41 | Pertahankan |
| `followup` | 61 | 145 | 19 | Pertahankan |
| `show`, `ls`, `history` | 32, 27, 33 | 334, 132, 1 | 70 | Pertahankan |
| `queue`, `ready`, `set`, `rename` | 23, 17, 13, 5 | 145, 123, 165, 9 | 96 | Pertahankan |
| `manual` | 22 | 206 | 36 | Sederhanakan (K8) |
| `quick` | 20 | 1 | (bersama `new`) | Pertahankan |
| `view` | 20 | 40 | viewer | Lihat V1–V4 |
| `amend`, `release`, `retry` | 13, 11, 5 | 0, 0, 0 | 51 | Pertahankan |
| `init`, `doctor` | 9, 4 | 8, 14 | 139 | Pertahankan |
| `go`, `accept` | 1, 1 | 0, 2 | 32 | Pertahankan, keluarkan dari teks skill bila perlu ruang |
| `test` | 10 | 7.127 | 70 | Pertahankan; perbaiki penantiannya (K2) |
| `brief` | 1 | 1.860 | 72 | Pertahankan |
| `verdict` | 0 | 1.219 | 73 | Pertahankan |
| `submit` | 3 | 1.028 | 114 | Pertahankan |
| `check`, `handoff`, `decide`, `assume`, `ask` | 0–1 | 835, 637, 600, 499, 247 | 65 | Pertahankan |
| `learn` | 3 | 615 | 22 | Sederhanakan (K4) |
| `void`, `uncheck` | 0 | 4, 3 | 32 | Pertahankan |

Angka agen lebih besar dari jumlah kejadian karena perintah yang ditolak
gerbangnya lalu diulang ikut terhitung (misalnya `verdict` 1.219 panggilan
untuk 736 putusan).

### 4.8 Viewer

Biaya baris [K]: server dan perhitungan 767 baris (`server.mjs`,
`snapshot.mjs`, `transcript.mjs`); halaman 1.094 baris (`app.js`, `replay.js`,
`trail.js`, CSS, HTML); galangan 3D 3.064 baris kode sendiri ditambah three.js
dan model yang di-vendor (5,3 MB; seluruh folder 5,5 MB) [K-space]. Uji:
`tests/viewer.test.mjs` 3.410 baris, lebih panjang dari uji seluruh CLI (1.507
baris) [K]; 34 dari 84 uji viewer bernama bagian galangan [K-viewer-tests].

Pemakaian: tidak terukur dari papan (bagian 2). `k2 view` dijalankan 20 kali
dari sesi utama [N-main]. Agen mencoba menjalankannya 2 kali dan ditolak.

**V1. Board** (halaman utama sejak tiket 261127180101; kanban, laci tiket, rel
ikon, replay): yang dipilih pemilik sebagai tampilan bawaan. Rekomendasi:
**pertahankan**.

**V2. Control room dan History**: tiket backlog 261127174101 sudah mengusulkan
viewer menjadi satu halaman Board. Rekomendasi: **ikuti tiket itu** (buang),
setelah pemilik memutuskan.

**V3. Kegiatan agen dari transkrip** (`transcript.mjs`, 57 baris [K]): satu-satunya
modul yang tahu Claude Code; menjawab "agen sedang apa". Rekomendasi:
**pertahankan**.

**V4. Galangan 3D** (`/p/<proyek>/space`)
- Guna: papan sebagai ruang kerja hidup; diminta pemilik.
- Biaya: bagian terbesar repo menurut baris dan ukuran [K-space]; dua dokumen
  keputusan tersendiri (`docs/galangan-padanan.md`, `docs/galangan-tahap2.md`).
- Mengubah hasil tiket: tidak, dan memang tidak dimaksudkan.
- Rekomendasi: **keputusan pemilik** (K10). Usulan: dipisah dari paket utama
  sebelum terbit, supaya alat inti kecil dan namanya mencerminkan inti.

### 4.9 Setelan (`settings.yml`)

| Setelan | Nilai di 13 papan [I] | Rekomendasi |
|---|---|---|
| `language`, `main_branch`, `test_command` | diisi semua | Pertahankan |
| `worktree_setup` | diisi 10 | Pertahankan |
| `worktree_teardown` | **kosong di 13** | Buang (K12) |
| `max_parallel` | 3 (12 papan), 2 (1) | Ikut K1 |
| `parallel_tests` | **false di 13** | Ikut K1 |
| `strict_paths` | **kosong di 13** | Buang atau isi saat init (K12) |
| `light_max_files` | 8 di 13 (bawaan) | Pertahankan; menaikkan jalur 12 kali |
| `stuck_after_minutes` | 60 di 12, tak ada di 1 | Pertahankan; `STUCK` muncul 52 kali di 8 transkrip [M-stuck] |
| `role_guard` | true di 12, tak ada di 1 | Pertahankan sebagai jalan keluar; tak pernah dimatikan |
| `model_worker`, `model_worker_light`, `model_reviewer`, `model_planner` | `model_worker: sonnet` di 3 papan | Pertahankan |

### 4.10 Anggaran kata

- Teks yang dijaga uji, dihitung seperti uji anggaran: 6.244 dari 6.250 kata;
  **tersisa 6** [J-total].
- Yang dibaca agen dalam satu langkah, menurut blok peran yang dipilih `k2
  brief` [J-step]: pekerja 788 kata (tiket standard, langkah pertama),
  reviewer 806 (ronde pertama), perencana 1.046, mandor 2.312. Ditambah
  pelajaran (sampai 1.549 kata [I]) dan tiket itu sendiri.
- Akibatnya: anggaran per folder menghalangi aturan baru (kejadian 4), tetapi
  tidak melihat pelajaran yang di beberapa papan sudah dua kali lipat teks
  peran.
- Rekomendasi: **sederhanakan cara mengukurnya** (keputusan K5).

---

## 5. Kejadian nyata dan kemampuan yang terlibat

**Kejadian 1. Loop tunggu uji yang macet berjam-jam** (laporan pialang nukitu,
7 Desember 2026; tiket backlog 261202135501)

- Yang terjadi: pekerja dan reviewer menjalankan uji di latar belakang, lalu
  menunggu hasilnya dengan putaran cek-dan-tidur. Berkas hasil tidak pernah
  terisi, karena `k2 test` hanya sempat mencetak "waiting for the test lock".
  Empat putaran hidup 1,5 sampai 3 jam; satu pekerja tertahan 3,5 jam (angka
  dari laporan pialang, dikutip di tiket 261202135501).
- Penyebab: **kunci uji bersama** (W3) membuat penantian panjang dan biasa;
  **`k2 test`** bisa berakhir tanpa baris hasil.
- Gagal mencegah: **aturan teks di peran pekerja** ("never poll with sleep")
  tidak dipatuhi dan tidak dijaga alat; **penahan berhenti** (H4) dan **`k2
  next`** tidak bisa membedakan agen sibuk dari agen macet.
- Angka: pesan menunggu kunci uji di 23% transkrip agen [M-testLockWait].

**Kejadian 2. `k2 next` menyuruh membangunkan agen yang masih menunggu ujinya
sendiri** (tiket backlog 261113211001, ditemukan 13 November, belum
dikerjakan)

- Yang terjadi: agen yang berhenti sebentar menunggu penyerahannya di latar
  belakang dicatat berakhir; `k2 next` mencetak `RESUME ... ended without
  handing over`. Bila dibangunkan, agen itu bisa menyerahkan dua kali.
- Penyebab: **penahan berhenti** (H4) menandai agen berakhir pada perhentian
  kedua; **`k2 next`** (R1) tidak melihat uji yang masih berjalan.
- Diperparah oleh: **kunci uji** (W3), karena penyerahan menunggu giliran.
- Angka: 99 baris RESUME semacam itu di 17 transkrip sesi utama
  [M-endedWithoutHandover], menyebut 44 agen berbeda; hanya 19 agen pernah
  dilepas [M-resumed-agents]; 321 penolakan berhenti [M-stopBlocked].

**Kejadian 3. Celah perintah pemilik lewat skrip** (tiket 261208074401, sudah
masuk main)

- Yang terjadi: reviewer di nukitu menjalankan Python dari folder sementara
  bersama; skrip `queue.py` peninggalan perencana ikut terbaca dan menjalankan
  tujuh `k2 answer` atas nama pemilik.
- Penyebab: **penjaga peran** (H3) hanya bergantung pada lingkungan proses,
  yang bisa dikosongkan proses anak.
- Gagal mencegah: aturan teks "leave no script that calls k2" dan "run Python
  with -I" di peran (sudah ada, tidak dijaga alat).
- Sudah dijawab: penjaga kini juga membaca baris perintah proses induk.

**Kejadian 4. Anggaran kata mengganjal tiket 261202104501**

- Yang terjadi: contoh penjelasan untuk mandor (`explaining.md`, 223 kata
  [J-skills/kerjaan2/explaining.md]) melampaui anggaran 6.000 kata; reviewer menolak ronde 1 karena
  pengecualiannya hanya asumsi pekerja; pemilik menaikkan anggaran ke 6.250.
- Penyebab: **anggaran kata** (4.10) diukur per folder, bukan per yang dibaca
  satu agen.
- Yang berjalan baik: **reviewer** (R3) dan **pertanyaan menahan** (N1)
  membawa keputusan itu ke pemilik alih-alih diam-diam.
- Sisa masalah: 6 kata tersisa [J-total]; sementara **pelajaran** (N9) yang
  tak dianggarkan tumbuh sampai 1.549 kata [I].

---

## 6. Yang tidak dinilai

- Apakah tiket `light` tanpa reviewer kemudian menyebabkan cacat: tiket bug
  tidak menyebut tiket asalnya, jadi tidak bisa dihubungkan.
- Berapa lama pemilik menghabiskan waktu per tiket: hanya jumlah hal yang
  menunggunya yang tercatat: 4,44 per tiket yang masuk main (1,15 pertanyaan
  perencana, 0,11 pertanyaan pekerja, 2,45 asumsi, 0,34 pemeriksaan tangan,
  0,38 tindak lanjut) [O1].
- Apakah penahan berhenti (H4) pernah membuat pekerja menyerahkan yang
  sebelumnya akan ditinggal.
- Pemakaian halaman viewer.

---


## 7. Keputusan untuk pemilik

Diurutkan dari yang paling berdampak. Setiap butir bisa diajukan sendiri dan
memuat empat bagian: situasi, contoh nyata, pilihan beserta akibatnya,
rekomendasi.

### K1. Satu tiket sekaligus sebagai bawaan

**Situasi.** Papan menjalankan sampai tiga tiket bersamaan (`max_parallel`).
Ujinya tidak bisa berjalan bersamaan: di semua 13 papan uji memakai satu kunci
[I], jadi tiket kedua dan ketiga sering menunggu giliran uji. 23% transkrip
agen memuat pesan "waiting for the test lock" [M1, M-testLockWait]. Selagi
menunggu, agen berhenti sebentar, dan dari situ lahir dua kejadian (bagian 5):
putaran tunggu yang macet berjam-jam, dan `k2 next` yang menyuruh membangunkan
agen yang masih menunggu. Selain itu 75 dari 665 tiket (11%) harus membawa main
masuk karena disalip tiket lain, dengan pekerja dan reviewer dikirim lagi
[C5, C6].

**Contoh.** Di nukitu dua tiket mockup berjalan bersamaan di aplikasi yang
sama; tiket yang sudah lolos kembali ke pekerjanya untuk integrasi dan ditinjau
ulang (tiket backlog 261127131301, butir 2).

**Pilihan.**
- (a) Tetap seperti sekarang. Tiket yang ujinya pendek bisa selesai lebih
  cepat; penantian kunci, integrasi, dan dua kejadian itu tetap ada.
- (b) Satu tiket sekaligus sebagai bawaan; paralel hanya bila proyek
  menyatakan ujinya terisolasi (`parallel_tests: true`) atau perencana
  menuliskan alasan dua tiket tidak saling mengganggu. Penantian kunci uji
  hilang di papan serial dan integrasi jauh berkurang; antrean selesai lebih
  lambat bila ada tiket yang benar-benar bisa berjalan bersamaan. Ini arah
  tiket backlog 261127131301.
- (c) Buang kerja paralel seluruhnya. Paling sederhana; kehilangan kemampuan
  yang sudah dibangun dan diuji, termasuk antrean merge bergiliran, dan tidak
  bisa dinyalakan lagi untuk proyek yang ujinya terisolasi.

**Rekomendasi: (b).** Separuh tiket selesai dalam 17 menit dari mulai sampai
masuk main [H3], jadi menunggu kunci uji beberapa menit sudah sebanding dengan
pekerjaannya sendiri. Keuntungan paralel belum pernah diukur; biayanya
terukur.

### K2. Papan tahu bahwa agen masih menunggu ujinya sendiri

**Situasi.** Saat pekerja menyerahkan tiket, uji berjalan beberapa menit. Bila
agen berhenti sebentar selama itu, hook penahan berhenti menolaknya; pada
perhentian kedua papan mencatat agen itu berakhir, dan `k2 next` menyuruh
mandor membangunkannya. Baris RESUME seperti itu muncul 99 kali dan menyebut 44
agen berbeda; hanya 19 agen yang pernah benar-benar dilepas [M-endedWithoutHandover,
M-resumed-agents].

**Contoh.** Di papan kerjaan2, pekerja tiket 261113190707 berhenti menunggu
ujinya, `k2 next` mencetak RESUME, dan beberapa menit kemudian pekerja itu
melapor sendiri `SUBMITTED` (tiket backlog 261113211001). Pekerja audit ini
mengalaminya juga: penahan berhenti menolaknya selagi ia menunggu uji di latar.

**Pilihan.**
- (a) Aturan teks saja, seperti sekarang. Kejadiannya berulang; mandor tetap
  harus menebak agen mana yang sibuk.
- (b) `k2 next` melihat penanda uji yang masih berjalan dan menjawab `WAIT`;
  `k2 test` dan `k2 submit` selalu berakhir dengan hasil atau kegagalan batas
  waktu. Dua tiket backlog (261113211001, 261202135501) menjadi satu
  pekerjaan; perlu kode dan uji baru di `k2 next` dan jalan uji.
- (c) Hapus penahan berhenti. Kejadian ini hilang, tetapi pekerja yang
  benar-benar berhenti tanpa menyerahkan baru ketahuan saat mandor membaca
  laporannya.

**Rekomendasi: (b),** dikerjakan setelah K1, karena K1 sudah menghilangkan
sebagian besar penantian.

### K3. Daftar yang terbukti dan tidak dipangkas

**Situasi.** Putaran penyederhanaan sesudah audit ini akan membuang dan
mengubah banyak hal. Beberapa kemampuan terbukti mengubah hasil tiket dengan
angka: reviewer terpisah (87 tiket dikembalikan [C3]), uji saat menyerahkan
dan saat merge (322 dan 6 jalan merah tertahan [D1, D3]), pertanyaan di depan
oleh perencana (767 [E1]), tindak lanjut (183 menjadi tiket [B1]), penjaga
peran (72 penolakan [M-refused, M-force, M-notYours]), segel kontrak (29
perubahan lewat pemilik [H1]), serah-terima (bahan 75 integrasi [C5]).

**Contoh.** Reviewer tiket nukitu 261205063401 menemukan saldo Mitra yang
salah hitung (2.700.000 lawan 4.200.000) yang lolos dari uji pekerja; tanpa
reviewer, angka itu masuk main.

**Pilihan.**
- (a) Daftar ini dinyatakan tidak disentuh dalam putaran penyederhanaan.
  Tiket penyederhanaan lebih kecil dan aman; bila salah satunya ternyata
  perlu diubah, itu tetap bisa diajukan sendiri.
- (b) Tanpa daftar; setiap tiket penyederhanaan menimbang semuanya lagi.
  Lebih bebas, tetapi kemampuan yang terbukti bisa ikut terpangkas demi
  anggaran kata, seperti yang hampir terjadi di tiket 261202104501.

**Rekomendasi: (a).**

### K4. Pelajaran antartiket dibatasi dan dirapikan

**Situasi.** Setiap `k2 learn` menambah satu baris ke `lessons.md`; papan
menyimpan 60 baris terakhir dan mencetak semuanya ke setiap pekerja dan
perencana. Di empat papan terbesar isinya 1.298 sampai 1.549 kata [I], lebih
panjang dari teks peran pekerja (788 kata [J-step]), dan di luar anggaran kata.
Agen sudah menulis 615 pelajaran [N-agent]; yang lama terbuang hanya karena
sudah tua, bukan karena tak berguna.

**Contoh.** Brief pekerja audit ini memuat 11 pelajaran tentang galangan 3D
(derek, perahu, dok) dari 21 pelajaran papan kerjaan2 [I-kerjaan2-yard], tidak
satu pun berhubungan dengan audit.

**Pilihan.**
- (a) Tetap. Biaya kata terus tumbuh sampai batas 60 baris di setiap papan.
- (b) Batas dalam kata (misalnya 400) dan dihitung dalam anggaran; perencana
  merapikan saat menyusun antrean (menggabung, membuang yang basi), seperti
  yang sudah dijanjikan blueprint §9. Pelajaran yang bertahan lebih sedikit
  tetapi terpilih; perencana mendapat satu tugas lagi.
- (c) Buang pelajaran; yang penting dipindah pemilik ke `CLAUDE.md` proyek.
  Paling ringan, tetapi jebakan antartiket tidak lagi sampai otomatis.

**Rekomendasi: (b).**

### K5. Anggaran kata diukur per brief

**Situasi.** Uji anggaran menjumlahkan semua teks di `skills/kerjaan2/`,
`roles/`, dan `agents/`: 6.244 dari 6.250, tersisa 6 [J-total]. Padahal tidak
ada agen yang membaca semuanya: dalam satu langkah pekerja membaca 788 kata,
reviewer 806, perencana 1.046, mandor 2.312 [J-step], ditambah pelajaran.

**Contoh.** Tiket 261202104501 harus menunggu pemilik menaikkan anggaran
karena 223 kata contoh untuk mandor [J-skills/kerjaan2/explaining.md], yang
tidak pernah dibaca pekerja.

**Pilihan.**
- (a) Tetap anggaran per folder; setiap aturan baru memangkas aturan lain,
  sementara pelajaran tetap tak terhitung.
- (b) Anggaran per yang dibaca satu agen dalam satu langkah, termasuk
  pelajaran: misalnya mandor 2.500, setiap brief 1.500. Yang dijaga adalah
  beban baca sesungguhnya; total folder boleh tumbuh bila bloknya tidak dibaca
  bersamaan. Ujinya harus diganti.
- (c) Naikkan angka lagi bila perlu. Murah sekarang, mengulang kejadian 4
  nanti.

**Rekomendasi: (b),** bersama K4.

### K6. Tinjauan atas integrasi hanya bila konflik diubah dengan tangan

**Situasi.** Tiket yang sudah lolos lalu disalip tiket lain harus membawa main
masuk. Sekarang pekerja dikirim untuk menggabung, lalu reviewer dikirim untuk
menilai penggabungan itu. Dari 76 tinjauan semacam itu, 76 lolos [C5].

**Contoh.** skeleto 261201204102 (katalog penolakan aturan): lolos, lalu
bentrok dengan main. Pekerja menyelesaikan konfliknya dalam 39 detik dan uji
penuh lulus pada keadaan tergabung (20 detik); reviewer dikirim dan
meloloskannya 20 detik kemudian dengan catatan "explorer build.test.ts all 28
pass after merge", yaitu uji yang sama (jejak tiket itu).

**Pilihan.**
- (a) Tetap. Satu kiriman reviewer per integrasi, tanpa pernah menolak.
- (b) Uji hijau pada keadaan tergabung cukup; reviewer hanya dikirim bila
  pekerja mengubah berkas yang bentrok di luar penanda konflik. Mengubah
  keputusan 0.10.0 ("apa pun yang diubah pengerja saat membawa main masuk
  dilihat peninjau"). Lebih hemat; penyelesaian konflik yang keliru tetapi
  hijau dan tidak mengubah berkas lain lolos tanpa mata kedua.
- (c) Buang tinjauan integrasi sepenuhnya. Paling hemat; setiap penyelesaian
  konflik yang keliru tetapi hijau lolos tanpa mata kedua.

**Rekomendasi: (b).** Bila K1 diambil, integrasi sendiri menjadi jarang dan
butir ini kecil dampaknya.

### K7. Asumsi tidak lagi menunggu konfirmasi

**Situasi.** Setiap asumsi pekerja dan perencana masuk kotak masuk sampai
pemilik mengonfirmasinya. 85% konfirmasi diberikan berborongan [F2], 656
asumsi tidak pernah dilihat [B1], dan hanya 2,4% yang pernah dibatalkan [F1].

**Contoh.** Tiket nukitu 261205063401 (setiap perubahan Saldo dicatat sebagai
gerakan) membawa empat asumsi teknis panjang tentang entity, data awal, dan
bentuk gerakan; keempatnya masih belum dilihat walau tiketnya sudah masuk
main.

**Pilihan.**
- (a) Tetap. Kotak masuk penuh butir yang tidak dibaca; pemilik terbiasa
  mengonfirmasi semuanya sekaligus, sehingga asumsi yang penting tenggelam.
- (b) Asumsi tetap dicatat dan terlihat di tiket, tetapi tidak menunggu
  konfirmasi: ringkasannya disebut sekali di laporan mandor saat tiket masuk
  main, dan pemilik hanya bertindak bila ingin membatalkan. `k2 confirm` dan
  lencana "≈" hilang. Asumsi yang keliru tetap bisa dibatalkan kapan saja,
  tetapi tidak ada lagi tanda mana yang sudah dilihat.
- (c) Buang asumsi; pekerja hanya bertanya. Pekerja kembali berhenti menunggu,
  berlawanan dengan prinsip §5.

**Rekomendasi: (b).**

### K8. Pemeriksaan tangan hanya bila pemilik memintanya

**Situasi.** Butir `(owner)` menjadi pemeriksaan tangan di kotak masuk. Dari
228, hanya 66 yang dijawab [G1]. Yang dijawab berguna: 8 gagal, dan
masing-masing meninggalkan saran tindak lanjut untuk diperbaiki.

**Contoh.** skeleto 261201133005 (kerangka tampilan explorer): pemeriksaan
"bilah atas dan kartu tidak terpotong di lebar ponsel, tema terang dan gelap"
dinyatakan gagal oleh pemilik pada 2 Desember; tidak ada uji otomatis yang
menangkapnya. Sementara itu 162 pemeriksaan lain masih menunggu [B1].

**Pilihan.**
- (a) Tetap. Tumpukan pemeriksaan yang tak akan dijawab terus tumbuh, dan
  pemeriksaan yang penting tidak terlihat di antaranya.
- (b) Butir `(owner)` hanya ditulis bila pemilik menyetujuinya saat tiket
  direncanakan; pemeriksaan yang tidak dijawab dalam beberapa hari setelah
  masuk main ditutup sebagai "tidak diperiksa", tercatat. Lebih sedikit butir,
  masing-masing lebih mungkin dijawab; yang ditutup tidak pernah dilihat.
- (c) Tahan merge sampai pemeriksaan dijawab. Mengubah keputusan no. 8;
  antrean menunggu pemilik.

**Rekomendasi: (b).**

### K9. Mandor tidak lagi mencatat agen dengan tangan

**Situasi.** Tabel loop di skill mandor menyuruh menjalankan `k2 agent`
setelah setiap kiriman, "a hook records it too; doing it twice is harmless".
Mandor menjalankannya 1.210 kali [N-main], padahal hook pencatat agen sudah
mencatat 1.646 kiriman [A4].

**Contoh.** Jejak tiket di k2-akunting tidak memuat satu pun catatan agen
ganda: setiap kiriman tercatat sekali, jadi panggilan tangan mandor tidak
menambah apa pun di papan.

**Pilihan.**
- (a) Tetap. Satu panggilan alat per kiriman dan kata di skill, tanpa hasil.
- (b) Teks loop mandor tidak lagi menyuruh `k2 agent`; perintahnya tetap ada
  untuk lingkungan tanpa hook (prinsip §7, inti netral). Bila hook gagal,
  `k2 next` tetap melihat tiket tanpa agen dan menyuruh mengirim lagi.

**Rekomendasi: (b).** Memberi ruang kata untuk K4 dan K5.

### K10. Galangan 3D sebelum terbit

**Situasi.** Galangan adalah bagian terbesar repo: 3.064 baris kode sendiri
dan 5,3 MB pustaka dan model yang di-vendor [K-space], 34 dari 84 uji viewer
[K-viewer-tests]. Ia tidak memengaruhi tiket, dan pemakaiannya tidak terukur.

**Contoh.** Brief pekerja di papan kerjaan2 sendiri membawa 11 pelajaran
galangan [I-kerjaan2-yard], dan uji viewer yang harus dibaca pekerja mana pun yang
menyentuh viewer sebagian besar tentang derek dan perahu.

**Pilihan.**
- (a) Tetap di paket utama. Orang yang memasang alat ini membawa 5,3 MB
  pustaka 3D; nama baru harus mencakupnya.
- (b) Dipisah menjadi paket tambahan, membaca data viewer yang sama. Paket
  utama kecil dan fokus; galangan tetap hidup untuk pemilik; perlu satu
  pekerjaan pemindahan.
- (c) Dibuang. Kehilangan pekerjaan yang disukai pemilik.

**Rekomendasi: (b).**

### K11. Control room dan History

**Situasi.** Sejak 27 November halaman proyek di viewer terbuka di Board;
Control room dan History hanya terbuka lewat tab (`?tab=control`,
`?tab=history`). Tiket backlog 261127174101 mengusulkan viewer menjadi satu
halaman Board. Audit tidak menemukan data pemakaian halaman mana pun (bagian
2).

**Contoh.** Isi utama Control room, "Menunggu Anda", sudah ditandai di kartu
Board dengan lencana asumsi, pemeriksaan tangan, pertanyaan, dan tiket lolos
yang belum di-merge (blueprint §12).

**Pilihan.**
- (a) Tetap dua tab itu. Kode dan uji keduanya tetap dirawat.
- (b) Kerjakan tiket 261127174101: viewer menjadi satu halaman Board. Kode
  dan uji berkurang; yang hanya ada di dua tab itu (riwayat per hari, lama
  pengerjaan) hilang atau pindah ke Board.

**Rekomendasi: (b),** dengan isi tiket itu sebagai bahan keputusannya.

### K12. Membuang setelan dan field yang tak pernah dipakai

**Situasi.** `worktree_teardown` kosong di 13 papan; `strict_paths` kosong di
13 papan, sehingga jalur tidak pernah naik ke strict sendiri [I]; field
`labels` diisi di 180 tiket [B7] tetapi tidak dibaca kode mana pun;
`priority` hanya mengurutkan tiket yang tidak ada di antrean.

**Contoh.** Tiket skeleto 261118104601 dan 261118104602 berlabel
`[docs, best-practices]`; tidak ada perintah, halaman, atau gerbang yang
memakai label itu.

**Pilihan.**
- (a) Tetap. Tidak merugikan, tetapi menambah yang harus dijelaskan saat
  terbit.
- (b) Buang `worktree_teardown` dan `labels`; `strict_paths` diisi lewat satu
  pertanyaan saat `k2 init` atau dibuang; `priority` tetap (murah). Papan lama
  yang masih memuat field itu harus tetap terbaca.

**Rekomendasi: (b).** Dampaknya kecil; layak dikerjakan bersama penggantian
nama.

### K13. Hak pekerja menulis saran tindak lanjut

**Situasi.** Hanya reviewer yang boleh `k2 followup`. Pekerja mencobanya 6
kali dan ditolak [M-refused-commands]; temuannya lalu hanya masuk laporan,
yang tidak dibaca ulang. Tujuh dari sepuluh saran tindak lanjut menjadi tiket
sungguhan [B1].

**Contoh.** Seorang pekerja di pencatat-keuangan mencoba `k2 followup` dan
ditolak penjaga peran dengan pesan "`k2 followup` is not the worker's to run"
(transkrip agen `agent-a8fd3c81fce14de24`).

**Pilihan.**
- (a) Tetap. Temuan pekerja di luar tiketnya hanya selamat bila mandor
  menyalinnya dari laporan.
- (b) Pekerja boleh menulis tindak lanjut untuk temuan di luar
  `Out of scope`-nya. Kotak masuk sedikit lebih ramai; temuan tidak hilang.

**Rekomendasi: (b),** kecil dan murah.

### K14. Jalur strict

**Situasi.** Tiket yang menyentuh uang, login, izin, atau data yang tak bisa
dipulihkan berjalan di jalur strict: pekerja wajib membuktikan setiap
penjaganya bisa merah (Red-proof), dan reviewer merusak ulang kode sendiri. Di
133 tiket strict, tingkat penolakannya sama dengan standard (15,8% lawan
15,6% [C4]), dan penolakan karena uji yang tetap hijau sama jarangnya di kedua
jalur (2 kali masing-masing [C7]).

**Contoh.** Tiket strict nukitu 261205063401 mencatat dua baris Red-proof
pekerja ("semua merah"), lalu reviewer menemukan cacat saldo Mitra lewat
percobaan dengan data awal, bukan lewat merusak kode.

**Pilihan.**
- (a) Tetap. Biayanya satu langkah tambahan pekerja dan reviewer per tiket
  strict; manfaatnya tidak terlihat di data, tetapi jalur ini dibuat untuk
  kejadian jarang yang mahal, yang memang sulit terlihat dalam 133 tiket.
- (b) Pertahankan perusakan oleh reviewer, buang Red-proof wajib pekerja.
  Lebih hemat; uji lemah baru ketahuan saat ditinjau.
- (c) Gabung strict ke standard. Paling sederhana; tidak ada lagi tempat
  khusus untuk perubahan berisiko tinggi.

**Rekomendasi: (a),** ditambah satu catatan di putusan reviewer strict tentang
apa yang ia rusak dan apakah ada uji yang tetap hijau, supaya audit berikutnya
bisa menilainya. Dampaknya kecil dibanding butir di atas, maka diletakkan
terakhir.

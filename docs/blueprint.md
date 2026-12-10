# Cetak biru kerjaan2

Status: **disetujui pemilik, 11 November 2026.** Tahap 1 sedang dibangun.
Tanggal: 11 November 2026.

`kerjaan2` adalah penulisan ulang `kerjaan` dari nol. Yang diwarisi adalah
pelajarannya, bukan kode, format, atau aturannya.

---

## 1. Pelajaran dari kerjaan

Diukur di `nukitu-mockup` (449 tiket selesai) dan dibaca dari repo `kerjaan` 1.18.2.

| # | Yang terjadi di kerjaan | Angka | Jawaban kerjaan2 |
|---|---|---|---|
| 1 | `## Notes` jadi keranjang segala hal, prosa bebas yang lalu diurai skrip | 80% isi tiket, median 9 KB | Catatan bertipe, hanya ditulis CLI (§4) |
| 2 | Commit khusus papan menenggelamkan riwayat git | 1.271 dari 2.023 commit | Satu commit per tiket: commit merge membawa tiketnya (§8) |
| 3 | Pemeriksaan tangan yang ditunda tidak pernah ditagih | 66 butir di 57 tiket `done` | Kotak masuk pemilik (§6) |
| 4 | Saran tindak lanjut terkubur di tiket `done` | ±265 saran, ±74 diputuskan | Kotak masuk pemilik (§6) |
| 5 | Semua tiket lewat upacara yang sama | hanya ±7% pernah ditolak | Tiga jalur menurut risiko (§7) |
| 6 | Mesin paralel paling rumit, paling jarang dipakai | ±2.500 baris, 2–6 tiket | Worktree jadi bawaan; antrean merge dihitung dari keadaan, tanpa berkas dan catatan tersendiri (§8) |
| 7 | Aturan panjang dan tersalin di banyak tempat | anggaran 18.000 kata | Anggaran 6.000 kata; aturan dikirim tepat waktu oleh `k2 brief` (§9) |
| 8 | 12 skrip bash, saling memanggil | ±5.000 baris + 13.000 baris uji | Satu CLI Node tanpa dependensi (§10) |
| 9 | Keadaan penting hanya ada di ingatan mandor (ID agen, pelajaran antartiket), ditambal `handoff.md` dan hook penebak persen konteks | — | Keadaan selalu di disk; tidak ada yang perlu diserahterimakan (§9, §11) |
| 10 | Rantai berhenti seluruhnya saat satu tiket butuh keputusan | — | Asumsi tercatat; hanya tiket itu yang menunggu (§5) |
| 11 | Field yang tidak memutuskan apa pun | `reporter` 92% sama, `assign_to` konstan | Dibuang (§4) |
| 12 | Mode khusus bercabang di semua agen ("tanpa tiket", "merge postponed", "mark it done") | — | Tiket murah dibuat (`k2 quick`), jadi mode khusus hilang |

Yang **dipertahankan** karena terbukti: status adalah folder; satu fakta di satu
tempat; mandor tidak menulis kode; pengerja berkonteks bersih; peninjau
independen yang menjalankan pemeriksaan sendiri; bukti uji bersidik jari;
struktur berbahasa Inggris, prosa dalam bahasa papan.

## 2. Tujuh prinsip

1. **Satu fakta, satu tempat.** Judul dan ID di nama berkas, status di folder, "sudah di-merge" di git.
2. **Manusia menulis kontrak; mesin menulis catatan.** Apa pun yang kelak dibaca skrip ditulis oleh CLI dalam bentuk tetap, tidak pernah diurai dari prosa.
3. **Proses sebanding risiko.** Mengganti kata di tombol tidak membayar harga jalur pembayaran.
4. **Aturan dipaksa alat, bukan ingatan.** Gerbang di CLI dan hook; teks aturan pendek.
5. **Yang menunggu manusia tidak boleh hilang.** Semuanya muncul di satu kotak masuk sampai tuntas.
6. **Keadaan ada di disk, bukan di konteks agen.** Sesi boleh diringkas atau diganti kapan saja.
7. **Inti netral.** Format papan, CLI, dan teks peran tidak tahu apa-apa tentang Claude Code; plugin hanyalah adaptor.

## 3. Struktur folder

```
<repo>/
├── .kerjaan2/
│   ├── settings.yml        bahasa, perintah uji, jalur, model, batas
│   ├── backlog/            gagasan, belum siap
│   ├── todo/               siap dikerjakan
│   ├── in_progress/        sedang dikerjakan (punya worktree)
│   ├── review/             menunggu peninjau, atau sudah lolos dan menunggu merge
│   ├── done/               sudah masuk main
│   ├── cancel/             dibatalkan, dengan alasannya
│   ├── log/<id>.jsonl      jejak mesin per tiket; tidak pernah pindah folder
│   ├── queue.yml           urutan antrean; ditulis CLI
│   ├── lessons.md          pelajaran proyek antartiket; dibatasi ukurannya
│   └── .state/             keadaan sementara (kunci, agen berjalan, kemajuan uji); diabaikan git
└── .worktrees/
    └── <id>-<judul-pendek>/     satu worktree per tiket yang berjalan; diabaikan git
```

- Enam nama status tetap seperti `kerjaan`: sudah dikenal dan terbukti cukup.
- `.worktrees/` dan `.kerjaan2/.state/` didaftarkan ke `.git/info/exclude` oleh `k2 init`, jadi `.gitignore` proyek tidak disentuh.
- Papan hanya hidup di pohon utama. Setiap worktree dibuat tanpa `.kerjaan2/` (sparse checkout), dan `k2` selalu menemukan papan utama dari mana pun ia dipanggil. Aturan kerjaan "perintah papan dari pohon utama, uji dari worktree" hilang.

## 4. Penamaan dan isi tiket

### Nama

| Benda | Bentuk | Contoh |
|---|---|---|
| Berkas tiket | `<id> <judul>.md` | `261111141501 Ulasan mitra tampil per halaman.md` |
| Jejak mesin | `log/<id>.jsonl` | `log/261111141501.jsonl` |
| Worktree | `.worktrees/<id>-<judul-pendek>/` | `.worktrees/261111141501-ulasan-mitra-tampil-per/` |
| Cabang | `k2/<id>-<judul-pendek>` | `k2/261111141501-ulasan-mitra-tampil-per` |

- **ID: waktu pembuatan, `yymmddhhmmxx`** (keputusan pemilik): menit pembuatan ditambah nomor urut dua digit. Tahan bentrok antarmesin dan urut menurut waktu. `k2 new` memilihnya di bawah kunci, dan setiap perintah juga menerima beberapa digit terakhirnya bila tidak ambigu.
- Judul pendek dibuat CLI dari empat kata pertama. Agen tidak pernah menyusun jalur sendiri: semua perintah menerima ID saja.

### Isi berkas tiket

Satu berkas, dua zona. Zona atas adalah **kontrak**, ditulis manusia atau mandor,
dan beku setelah tiket masuk `todo`. Zona bawah adalah **catatan**, hanya
ditulis `k2`.

```markdown
---
type: feature            # bug | feature | task
priority: medium         # high | medium | low
lane: standard           # light | standard | strict  (§7)
labels: [dashboard]
blocked_by: []
related: [0398]
touches: [dashboard2/js/, test/wilayah/]   # perkiraan, boleh kosong
created: 2026-11-11 14:15
---

## Background
## How to reproduce        (hanya bug)
## Request
## Done when
- [ ] Ulasan tampil lima per halaman, dibagi oleh server
- [ ] (owner) Rupa halaman di HP sungguhan
## Out of scope            (opsional: yang sengaja tidak dikerjakan)

<!-- k2: di bawah ini ditulis k2, jangan disunting tangan -->

## Questions
- Q1 [answered] Cari di log: di server atau dibuang? Saran: dibuang. → Dibuang. (mirza, 11 Nov)

## Assumptions
- A1 [unseen] Halaman kosong menampilkan "Belum ada ulasan", bukan disembunyikan.
  Mengapa: mengikuti halaman lain. Bila salah: ubah satu teks di `ulasan.js`.

## Decisions
- Saringan dikerjakan server, karena daftar berhalaman.

## Manual checks
- M1 [waiting] Rupa di HP (butir 2): 1) … 2) … Harus terlihat: …

## Handoff
Yang berubah, mengapa, dan apa yang tidak boleh rusak. Maksimal ±150 kata.

## Review
- 2026-11-11 standard, putaran 1, a1b2c3d: lolos. Butir 1: uji X merah saat …

## Follow-ups
- F1 [open] Ekspor berjalan tanpa batas waktu.
```

Perubahan terhadap kerjaan:

| Dibuang | Sebabnya |
|---|---|
| `reporter`, `assign_to` | Nyaris konstan; tidak memutuskan apa pun |
| `updated`, `## History` | Ada di `log/<id>.jsonl` dan git |
| `review` | Diganti `lane`, yang juga menentukan model dan gerbang |
| `## Notes` | Dipecah menjadi tujuh bagian bertipe di atas |

| Baru | Gunanya |
|---|---|
| `lane` | Seberapa berat proses tiket ini |
| `touches` | Perkiraan berkas, kini field, bukan kalimat di Notes; hanya saran untuk urutan |
| `(owner)` di butir `Done when` | Butir yang hanya bisa diperiksa manusia; otomatis jadi `Manual checks` |
| `## Out of scope` | Mengurangi tebakan dan pelebaran kerja |
| `## Assumptions` | Permintaan pemilik: bagian khusus, tampil sebagai lencana di viewer |
| `## Handoff` | Bahan utama saat konflik merge dan saat pengerja diganti |

Aturan zona catatan:

- Bagian kosong tidak ditulis sama sekali.
- Setiap entri satu sampai tiga baris, dengan nomor (`Q1`, `A1`, `M1`, `F1`) dan status dalam kurung siku. CLI menolak entri yang terlalu panjang.
- Tinjauan yang lolos paling banyak satu baris per butir. Keluaran perintah tidak pernah masuk tiket.
- Kontrak tetap ditulis untuk pembaca awam (tanpa nama berkas). Nama berkas dan fungsi boleh di zona catatan: itu memang untuk pelaksana.

### Jejak mesin (`log/<id>.jsonl`)

Satu baris JSON per kejadian: perpindahan status (waktu, sesi), agen mulai dan
selesai (peran, model, ID agen), jalan uji (perintah, lama, sidik jari isi),
sinkron dan merge (commit), putaran tinjauan. Manusia tidak membacanya; viewer
menggambarnya sebagai linimasa dan `k2` memakainya untuk gerbang.

## 5. Saat ragu: antrean tidak pernah menunggu pemilik

`todo` adalah ruang tunggu: tiket masuk ke sana hanya bila tidak ada lagi yang
perlu ditanyakan. Karena itu **planner menutup semua celah di depan**, selagi
pemilik masih ada: setiap titik terbuka (dua tafsir, pilihan alternatif, batas
yang tidak disebut, ~~kasus galat yang tidak dijelaskan~~) menjadi pertanyaan, dan
tiket tidak bisa masuk `todo` sebelum semuanya dijawab. (Kasus galat diganti
10 Desember 2026, bagian "Jalur utama dulu": menjadi tiket lanjutan.)

Pertanyaan baru tetap bisa muncul saat membangun. Pengerja tidak pernah
berhenti menunggu (keputusan pemilik, 12 November 2026), ~~tanpa kecuali~~
kecuali dua hasil survei sebelum kode, URUTAN dan BERTENTANGAN (diubah
10 Desember 2026, bagian "Survei sebelum kode"):

| Jenis keraguan | Yang dilakukan pengerja | Akibatnya |
|---|---|---|
| Murah dibatalkan | `k2 assume`: asumsi, alasannya, cara membatalkannya; lanjut | Lencana "≈ asumsi" sampai pemilik melihatnya |
| Tak bisa dibatalkan, atau mengubah arah produk | `k2 ask --blocking`, lalu **membangun pilihan yang ia sarankan** | Tiket ditinjau seperti biasa, lalu **ditahan sebelum merge**. Setuju (`--agrees`): langsung masuk antrean merge. Tidak (`--differs`): kembali ke pengerja |
| Tidak mengubah apa yang dibangun | `k2 ask`; lanjut | Muncul di kotak masuk |

Tiket yang ditahan keluar dari antrean merge, jadi tidak menghalangi tiket
lain; hanya tiket yang `blocked_by` kepadanya yang ikut menunggu. Mandor tidak
pernah membuka pertanyaan selagi masih ada agen yang bekerja: baris `OWNER`
dari `k2 next` dikumpulkan dan diajukan saat antrean diam.

Asumsi punya tiga keadaan: `unseen` → `confirmed` atau `overturned`.

**Yang tidak boleh berjalan berdampingan** juga diputuskan planner:

| Hubungan | Tanda | Akibat |
|---|---|---|
| Butuh hasil tiket lain | `blocked_by` | Mulai setelah tiket itu masuk main |
| Pekerjaan fondasi (struktur data, antarmuka bersama, ganti nama lintas berkas) | `solo: true` | Berjalan sendirian; tidak ada yang mulai di sampingnya atau menyalipnya |
| Hanya menyentuh berkas yang sama | — | Paralel; antrean merge yang membereskan |

## 6. Kotak masuk pemilik

Tidak ada berkasnya: `k2 inbox` menghitungnya dari papan dan git setiap kali
dipanggil, jadi tidak bisa basi.

| Isi | Asal | Tuntas ketika |
|---|---|---|
| Pertanyaan terbuka | `## Questions` | dijawab |
| Asumsi belum dilihat | `## Assumptions` | dikonfirmasi atau dibatalkan |
| Pemeriksaan tangan | `## Manual checks` | pemilik menyatakan lulus atau gagal |
| Merge tertahan | tiket lolos yang `k2 land`-nya ditahan | sebabnya dibereskan, lalu merge |
| Saran tindak lanjut | `## Follow-ups` | dijadikan tiket atau ditolak |
| Ditolak dua kali | jejak mesin | pemilik memutuskan |
| Macet | tiket `in_progress` tanpa agen hidup, worktree yatim | dilanjutkan atau dibersihkan |

Pemilik menuntaskannya lewat percakapan ("konfirmasi semua asumsi 1501", "cek
tangan 398 lulus"); mandor memanggil `k2`. Viewer menampilkan kotak masuk yang
sama, hanya-baca.

## 7. Tiga jalur

| | `light` | `standard` | `strict` |
|---|---|---|---|
| Untuk | teks, tampilan, perubahan kecil yang mudah dibatalkan | pekerjaan biasa | uang, login, izin, data tak tergantikan |
| Pengerja | model hemat | model sesi | model sesi |
| Uji penuh hijau pada isi yang diserahkan | ya | ya | ya |
| Peninjau terpisah | tidak; gerbang mekanis `k2 submit` | ya | ya |
| Tiap butir dibuktikan dengan menjalankan sesuatu | pengerja | peninjau | peninjau |
| Sabotase: uji dibuktikan bisa merah | tidak | tidak | pengerja dan peninjau |
| Salinan bersih untuk meninjau | tidak | tidak | ya |

- **Siapa memilih.** Planner mengusulkan dari apa yang akan diubah, dengan alasannya; pemilik bisa menimpa per tiket.
- **Naik otomatis, tidak pernah turun.** Saat `k2 submit`, CLI membandingkan perubahan nyata dengan `strict_paths` dan `light_max_files` di settings. Tiket `light` yang ternyata menyentuh jalur berisiko atau terlalu lebar naik jalur sendiri dan mendapat peninjau.
- **Gerbang mekanis `light`.** Uji hijau pada sidik jari yang sama dengan isi cabang, setiap butir punya bukti, `Handoff` terisi, tidak ada pertanyaan menahan.
- Sabotase wajib bagi pengerja di setiap tiket (seperti di kerjaan) dihapus: itu sumber waktu terbesar, dan kini hanya dibayar di `strict`.

## 8. Kerja paralel: worktree sebagai bawaan

Setiap tiket dikerjakan di worktree-nya sendiri, juga saat hanya satu yang
berjalan. Jadi hanya ada satu cara kerja.

```
k2 start <id>    todo → in_progress; buat .worktrees/<id>-…/ dan cabang k2/<id>-… dari main;
                  jalankan worktree_setup
   pengerja bekerja dan commit di cabangnya
k2 submit <id>   tarik main ke cabang → uji keadaan tergabung → gerbang → review (jalur light: langsung bertanda lolos)
   peninjau menilai keadaan tergabung itu
k2 verdict pass   tetap di review, bertanda lolos
k2 land <id>     masuk main → done; hapus worktree dan cabang
```

**Yang selesai duluan langsung masuk main.** Tidak menunggu tiket lain. Konflik
jadi kecil dan muncul saat konteks pengerjanya masih hangat.

**Antrean merge dengan kunci giliran** (keputusan pemilik, 12 November 2026).
Tiket masuk antrean saat lolos, urut menurut waktu lolos. Hanya tiket terdepan
yang boleh digabung; `k2 land` pada tiket lain menjawab `WAITING` dengan
nomor antreannya dan tidak mengubah apa pun. Tiket terdepan memegang
gilirannya sampai masuk main, juga selama konfliknya dibereskan pengerja dan
dilihat peninjau, sehingga main tidak bergerak di bawahnya dan satu tiket
disesuaikan paling banyak sekali. Giliran lepas pada tiga keadaan: tiket masuk
main; merge-nya ditahan untuk pemilik (ia keluar antrean, dan masuk lagi di
belakang setelah dibereskan); atau penyelesaian konfliknya ditolak peninjau
(pindah ke belakang). Antrean dihitung dari keadaan di disk, jadi tidak ada
berkas kunci yang bisa basi; `k2 status` menampilkannya.

Yang terjadi saat giliran tiba:

| Keadaan saat giliran tiba | Yang terjadi | Biaya agen |
|---|---|---|
| main tidak berubah sejak `submit` | langsung merge | nol |
| main berubah, gabung bersih | CLI menggabung, menjalankan uji sendiri, lalu merge | nol |
| gabung bersih tetapi uji merah | kembali ke pengerja, mode integrasi | pengerja |
| konflik | kembali ke pengerja, mode integrasi | pengerja; peninjau hanya bila pengerja mengubah di luar berkas yang bentrok (A4-2, 8 Desember 2026) |

**`done` berarti sudah masuk main.** Tiket yang lolos tetap di `review`
bertanda **lolos, belum di-merge** sampai `k2 land` berhasil, juga selama
integrasi. Integrasi bukan penolakan dan tidak menambah putaran.

(Temuan uji coba: tanpa giliran, satu tiket dibawa mutakhir dua kali karena
disalip tiket lain.)

**Siapa menyelesaikan konflik.** Pengerja tiket yang masuk belakangan,
dilanjutkan dari konteksnya sendiri. `k2 brief --mode integrate` memberinya
daftar berkas yang bentrok dan `## Handoff` dari setiap tiket yang masuk main
sejak cabangnya dibuat dan menyentuh berkas itu. Bila itu belum cukup, ia
menulis pertanyaannya dalam laporan; mandor melanjutkan pengerja tiket
seberang, lalu meneruskan jawabannya.

- Tidak ada agen merge-resolver tersendiri. Bila pengerja asli tidak bisa dilanjutkan, pengerja baru dikirim dengan mode integrasi yang sama.
- Pesan langsung antar-subagen memang ada di Claude Code, tetapi "agent teams" masih eksperimental. Lewat mandor adalah jalur yang stabil dan tercatat; pesan langsung bisa ditambahkan kelak tanpa mengubah rancangan.

**Urutan dan batas.**

- `queue.yml` hanya daftar ID berurutan, satu baris tujuan, dan tanda jeda opsional. Tata bahasa `order.md`, grup, dan baris lands-first hilang.
- Yang boleh berjalan bersamaan: tiket teratas yang `blocked_by`-nya sudah masuk main, sampai `max_parallel` (bawaan 3).
  (Diganti A4-1, 8 Desember 2026: serial sebagai bawaan, paralel hanya dengan pasangan tercatat; lihat bagian "Serial sebagai bawaan".)
- `touches` hanya saran: planner menjauhkan dua tiket yang perkiraannya bertumpuk berat, tetapi tidak melarangnya.
  (Diganti oleh bagian yang sama: `touches` kini perkiraan planner untuk menilai pasangan.)

**Uji di worktree berbeda.** Tiap worktree mendapat `K2_SLOT` dan `K2_TICKET`
untuk menamai port dan basis datanya. Bawaannya uji bergiliran lewat satu
kunci; `parallel_tests: true` melepasnya.

**Worktree yatim.** `k2 land` menghapus worktree dan cabang begitu merge
berhasil. `k2 doctor` melaporkan worktree tanpa tiket hidup, tiket hidup tanpa
worktree, cabang `k2/*` yang sudah di-merge, dan kunci basi; `--fix`
membereskan yang aman.

**Commit.** Commit merge ke main membawa serta berkas tiket (pindah ke `done`)
dan jejaknya, jadi satu tiket adalah satu commit di main, ditambah commit
kerja di cabangnya. Perpindahan selagi berjalan tidak di-commit. Perubahan
papan tanpa kode (tiket baru, antrean) di-commit sekali per penyusunan antrean.

## 9. Agen

Tetap tiga, ditambah mandor. Tidak ada agen baru: setiap peran tambahan yang
saya timbang ternyata lebih murah sebagai *mode* dari peran yang ada.

| Peran | Tugas | Yang berubah dari kerjaan |
|---|---|---|
| **mandor** (sesi utama) | Bicara dengan pemilik, menjalankan apa yang dikatakan `k2 next` | Tidak lagi menyimpan keadaan di ingatan; panduan 400 baris diganti keluaran `k2 next` |
| **planner** | Membaca backlog, memecah tiket besar, mengisi `touches` dan `lane`, menyusun antrean | Hanya menanyakan yang benar-benar menahan; merapikan `lessons.md` |
| **worker** | Satu tiket di worktree-nya sampai `k2 submit`; juga mode perbaikan dan integrasi | Satu perintah serah-terima menggantikan lima langkah |
| **reviewer** | Menilai butir demi butir, lalu `k2 verdict` | Hanya di `standard` dan `strict` |

**Aturan dikirim tepat waktu.** Definisi tiap agen hanya belasan baris: jalankan
`k2 brief <id> --role <peran>` dan ikuti. `brief` mencetak kontrak tiket,
catatan yang relevan, pelajaran proyek yang cocok, dan langkah untuk **keadaan
ini saja** (jalur, putaran, mode). Pengerja tiket `light` tidak pernah membaca
aturan sabotase; peninjau putaran pertama tidak membaca aturan putaran kedua.

**Pelajaran antartiket** pindah dari ingatan mandor ke `lessons.md`: jebakan,
konvensi, pola penolakan. Pengerja dan peninjau menambah lewat `k2 learn`;
berkasnya dibatasi ±60 baris.

**Model per peran**, bisa ditimpa di `settings.yml`:

| | Bawaan |
|---|---|
| worker `light` | `sonnet` |
| worker `standard` | `sonnet` (diubah 8 Desember 2026, lihat bagian terakhir) |
| worker `strict` | `opus` (idem) |
| reviewer, planner | `opus` (idem) |

**Anggaran teks aturan: 6.000 kata** untuk skill dan semua peran, dijaga oleh uji.

## 10. Satu CLI: `k2`

Node 18+, tanpa dependensi, tersedia di PATH lewat folder `bin/` plugin.
Keluarannya teks pendek.

| Kelompok | Perintah |
|---|---|
| Papan | `init` · `new` · `quick` · `ls` · `show` · `move` · `rename` · `cancel` · `status` · `inbox` · `doctor` |
| Antrean | `ready` · `queue` · `next` |
| Kerja | `start` · `brief` · `test` · `submit` · `verdict` · `land` |
| Catatan | `ask` · `answer` · `assume` · `confirm` · `overturn` · `decide` · `check` · `manual` · `handoff` · `followup` · `learn` |
| Viewer | `view` |

- `k2 quick "<permintaan>"` membuat tiket `light` dan langsung memulainya: pengganti mode "tanpa tiket".
- `k2 next` adalah mesin keadaan mandor: ia menjawab langkah berikutnya (kirim pengerja untuk tiket mana, dengan model dan prompt apa; lanjutkan agen yang mana; tanyakan apa ke pemilik).
- Yang tidak dibawa dari kerjaan: `repair.sh`, `release.sh` (urusan repo kerjaan sendiri, bukan fitur papan), `ticket-size.sh` dengan `--accept-size`, `--ack-unmerged`, `queue.sh compare`, catatan antrean merge di tiket, uji "hanya bahasa Inggris".

## 11. Hooks (adaptor Claude Code)

Empat hook. Penjaga peran berjalan di setiap pemanggilan Bash, tetapi hanya memulai Node bila pemanggilnya subagen; tiga lainnya tidak berjalan per pemanggilan alat.

| Kejadian | Yang dilakukan | Menggantikan |
|---|---|---|
| `SessionStart` (mulai, lanjut, sesudah ringkas) | Menyuntikkan apa yang sedang berjalan dan apa yang menunggu pemilik | Aturan "awal sesi", `handoff.md`, hook penebak persen konteks |
| `PostToolUse` pada `Agent` dan `SendMessage` | Mencatat ID agen ke tiketnya begitu agen dikirim atau dilanjutkan. Planner tidak terikat satu tiket: ia dicatat di keadaan lokal papan (`.state/planner.json`: siapa, sejak kapan, di mana transkripnya), dan dihidupkan lagi saat dilanjutkan dengan pesan | Mandor yang harus ingat `k2 agent`; mencegah pengerja kedua masuk worktree yang sama |
| `PreToolUse` pada `Bash` | **Penjaga peran**: menitipkan peran agen ke setiap perintah shell yang dijalankan subagen kerjaan2 (`export K2_ROLE=...;` di depan perintah); `k2` sendiri lalu menolak, dari argumennya yang sebenarnya, perintah yang bukan hak peran itu | Gerbang yang sebelumnya hanya berbasis kepercayaan |
| `SubagentStop` (pengerja dan planner kerjaan2) | Menolak sekali bila pengerja belum menyerahkan; bila ia tetap berakhir, menandainya di papan sehingga `k2 next` mengirim lagi. Planner yang berhenti tidak ditahan: catatannya di papan diakhiri | Sebagian besar `on-ticket-review.sh` |

Karena ID agen tersimpan di disk, mandor yang konteksnya baru diringkas cukup
membaca `k2 status` untuk melanjutkan agen yang sama. Menjalankan `k2 next`
setelah laporan agen tetap aturan mandor, bukan hook.

Belum terbukti di sesi sungguhan: apakah `agent_id` pada `SubagentStop` sama
dengan ID yang dikembalikan alat `Agent`, dan apakah keempat hook menyala. Dokumentasi Claude Code menyatakan
masukan hook di dalam subagen memuat `agent_id` dan `agent_type`; penjaga
peran bergantung pada itu.
Semua hook diuji dengan masukan tiruan.

## 12. Viewer

Hanya-baca, satu server untuk semua proyek, mengikuti papan secara langsung,
terang dan gelap, pas di HP, `--lan` untuk jaringan.

Tiga tab per proyek:

1. **Ruang kendali** (halaman utama)
   - *Menunggu Anda*: kotak masuk §6, dengan jumlah per jenis.
   - *Sedang berjalan*: satu kartu per agen (tiket, peran, model, jalur, langkah terakhir, lama, kemajuan uji, worktree).
   - *Antrean*: urutan berikutnya dan apa yang menahan tiap tiket.
   - *Selesai hari ini*, dan kesehatan worktree (aktif, yatim).
2. **Papan**: kanban enam kolom. Lencana di kartu: `≈` asumsi belum dilihat, `✋` cek tangan menunggu, `⚠` lolos tetapi belum di-merge (di kolom review), `?` pertanyaan terbuka.
3. **Riwayat**: tiket selesai per hari, lama pengerjaan, tingkat penolakan, sebaran jalur.

Laci tiket: Kontrak, Catatan, Linimasa (dari jejak mesin).

Kegiatan agen dibaca dari transkrip yang letaknya dicatat hook, bukan ditebak.
Rupa viewer diajukan sebagai mockup untuk disetujui di awal Tahap 3.

## 13. Susunan repo dan kenetralan

```
kerjaan2/
├── bin/k2                  pintu CLI; masuk PATH saat plugin aktif
├── core/                   papan, tiket, jejak, git, uji, land, inbox, doctor, brief   ← netral
├── roles/                  teks peran yang dicetak `k2 brief`                          ← netral
├── viewer/                 (Tahap 3)                                                   ← netral
├── skills/kerjaan2/        ┐
├── agents/                 ├ adaptor Claude Code: skill mandor, tiga pembungkus tipis, empat hook
├── hooks/                  ┘
├── .claude-plugin/
├── docs/                   cetak biru ini
└── tests/
```

Adaptor Claude Code tetap di folder baku plugin (`skills/`, `agents/`, `hooks/`)
agar terpasang tanpa konfigurasi tambahan; yang netral adalah `core/` dan
`roles/`.

Agen lain kelak cukup diberi adaptor: cara memanggil subagen dan cara
menyuntikkan `k2 status`. Format, CLI, dan teks peran tidak berubah.

Skill, teks peran, CLI, dan viewer berbahasa Inggris; prosa tiket mengikuti
`language` di settings.

## 14. Tahapan

| Tahap | Isi | Dicoba dengan |
|---|---|---|
| 1. Inti | Format, `k2` (papan, catatan, `start`/`submit`/`verdict`/`land` untuk satu tiket), skill, tiga agen, empat hook, tiga jalur | Beberapa tiket nyata, satu per satu, di satu proyek |
| 2. Paralel | Beberapa tiket bersamaan, mode integrasi, slot uji, `doctor`, kotak masuk lengkap | Satu batch 3–4 tiket yang sengaja bertumpuk berkas |
| 3. Viewer | Mockup → Ruang kendali, Papan, Riwayat | Memantau batch Tahap 2 dari HP |

Tiap tahap berakhir dengan hasil coba dan daftar yang diubah sebelum tahap
berikutnya.

### Keputusan pemilik (11 November 2026)

1. Cetak biru disetujui; dibangun bertahap.
2. ID tiket berbentuk waktu, `yymmddhhmmxx`.
3. Tahap 1 dicoba di proyek baru, `k2-akunting`, agar tidak mengganggu proyek yang ada.

### Keputusan pemilik sesudah uji coba (12 November 2026)

4. `done` berarti sudah masuk main; tiket yang lolos menunggu merge di `review`.
5. Riwayat tiket cukup di jejak mesin, dibaca lewat `k2 history <id>` dan kelak linimasa viewer; tidak ada `## History` di berkas tiket.
6. `.kerjaan2/` ikut di-commit; hanya `.state/` dan `.worktrees/` yang diabaikan git.

### Perbandingan aturan agen dengan kerjaan (12 November 2026)

Aturan agen `kerjaan` dibandingkan satu per satu dengan `kerjaan2`. Keputusan
pemilik atas hasilnya:

7. Peninjau menolak tiket karena: butir `Done when` tidak terpenuhi, ~~bug nyata
   di kode yang diubah~~, atau pelanggaran aturan proyek. (Di `kerjaan` hanya
   yang pertama.) Konsekuensi yang diterima: penolakan lebih sering.
   (Diganti 10 Desember 2026, bagian "Jalur utama dulu": bug nyata menolak
   hanya bila sesuatu yang sudah jalan menjadi rusak.)
8. Butir `(owner)` selalu ditunda; tidak ada pilihan menahan antrean.
   Konsekuensi: kode yang belum dilihat pemilik bisa sudah di main.
9. Antrean hanya punya tanda jeda; `chain: group | ticket` tidak dibawa.
10. Tinjauan `standard` membuktikan setiap butir dengan menjalankan sesuatu,
    seperti `normal` di `kerjaan`.
11. Aturan yang sempat hilang dipulihkan: membatalkan butir (`k2 void`), jalan
    uji agen lewat kunci uji (`k2 test <id> -- <perintah>`), agen tidak
    memanggil agen lain, jalur menentukan titik mulai dan bukan kesimpulan,
    penolakan ditulis lengkap, laporan pengerja memuat yang tidak dibuktikan
    dengan menjalankan, peninjau membaca aturan proyek dan tidak mengarang
    perintah, alur "tandai selesai", planner tidak menyunting tiket berjalan.
12. Menyusul di Tahap 3: keterangan pada setiap perintah Bash agen, untuk viewer.

Yang sengaja tidak dibawa dan konsekuensinya: sabotase oleh pengerja di setiap
tiket (hanya `strict`; uji yang tidak bisa gagal lebih mungkin lolos di
`standard`), peninjau untuk perubahan kecil (jalur `light` tanpa mata kedua),
perbandingan perkiraan berkas dengan hasil nyata (planner tidak belajar dari
perkiraan yang meleset).

### Jaminan saat merge (12 November 2026)

~~**Yang masuk main selalu persis isi yang ujinya lulus.**~~ Dicoret 10 Desember
2026 (tiket 261210153001, bagian "Tiket masuk main dengan tesnya sendiri"):
**yang masuk main lulus tes tiketnya sendiri**, pada isi yang persis akan
masuk; tes penuh hanya bila tiket tidak menyebut perintahnya. `k2 land`
memaksa ini, bukan mengandaikannya:

1. Cabang tiket harus sudah memuat seluruh main; kalau main bergerak, main
   ditarik dulu ke cabang.
2. Ujung cabang itu harus punya jalan uji ~~yang lulus~~ (perintah tes tiket
   itu, atau `test_command` bila tiket tidak menyebutnya) yang lulus pada
   sidik jari isi yang sama persis. Kalau tidak ada (main baru ditarik, ada commit sesudah lolos,
   atau tiket diterima pemilik tanpa tinjauan), uji dijalankan saat itu. Merah
   berarti tidak ada yang digabung dan tiket kembali ke pengerjanya.
3. Sesudah digabung tetapi sebelum di-commit, isi yang akan masuk main
   dibandingkan dengan sidik jari yang diuji. Berbeda berarti merge dibatalkan
   dan ditahan.
4. Antrean merge dan kunci `land` menjamin main tidak bergerak di antara
   langkah-langkah itu.

Peninjau bekerja di worktree tiketnya dan tidak boleh meninggalkan apa pun:
`k2 verdict` menolak bila worktree berubah selama tinjauan atau cabangnya
bergerak sejak diserahkan.

Batas jaminan ini: hanya sejauh ~~`test_command`~~ perintah tes tiket itu
menguji (kerusakan di bagian yang tidak diujinya baru terlihat di tes penuh
berkala, tiket 261210154101); proyek tanpa
`test_command` tidak punya jaminan; uji yang kadang lulus kadang gagal bisa
meloloskan; berkas yang diabaikan git (paket terpasang, `.env`) bisa berbeda
antara worktree dan pohon utama; dan commit yang dibuat langsung di main di
luar `k2` tidak diuji siapa pun.

### Sisa panduan kerjaan (12 November 2026)

Empat panduan `kerjaan` yang belum dibaca (tinjauan, kerja paralel, pengaturan,
perbaikan) dibandingkan juga. Keputusan pemilik: paket perbaikan kecil diambil.

- Planner: "kriteria dulu, jalur kemudian". (~~Input yang tidak divalidasi
  atau galat yang tidak ditangani menjadi butir `Done when`~~: diganti 10
  Desember 2026, bagian "Jalur utama dulu"; kasus itu menjadi tiket lanjutan.)
- `k2 start` melepas kunci papan selama `worktree_setup`; setup yang gagal
  mengembalikan tiket ke `todo`.
- Pengetahuan tentang `test_command`, giliran uji, dan kepemilikan data uji
  masuk README; variabel `K2_WORKTREE` ditambahkan.
- `k2 accept` meminta tiket susulan untuk temuan yang tersisa.
- Tiket keputusan punya butir untuk tempat keputusan itu berakhir.
- `k2 ls --session <id>` menggantikan kebiasaan label `sesi-<id8>`.
- Kebiasaan "aturan baru menyebut aturan yang digantikannya".

Tidak diambil sekarang, dengan konsekuensinya:

- **Letak worktree yang bisa diatur.** Worktree tetap di `.worktrees/` dalam
  repo, berlawanan dengan pelajaran `kerjaan` ("di samping repo"). Teruji aman
  untuk `node --test` dan ripgrep; `grep -r` menelusurinya; Jest, Vitest,
  ESLint, dan Flutter belum diuji. Proyek yang alatnya menelusuri folder itu
  harus mengecualikannya di konfigurasi alatnya sendiri.
- **Batas jalur untuk proyek mock.** Jalur tetap bisa naik sendiri di papan
  mana pun.
- **Uji pemicu skill.** Deskripsi skill belum pernah diukur.

### Tinjauan independen atas 0.9.0 (12 November 2026)

Satu agen peninjau independen memeriksa 0.9.0 dan menemukan dua puluh cacat.
Semuanya diperbaiki di 0.10.0 atas keputusan pemilik. Yang mengubah rancangan:

- **`k2 land` transaksional.** Commit merge yang gagal membatalkan semua
  langkahnya; tiket tetap di `review` dan ditahan. Merge milik pemilik yang
  sedang terbuka di pohon utama tidak pernah disentuh.
- **Hanya isi yang dinilai yang masuk main.** Ujung cabang harus commit yang
  dinilai peninjau (atau yang lolos gerbang, di jalur `light`). Commit sesudah
  itu mengembalikan tiket ke pengerjanya untuk diserahkan ulang. Apa pun yang
  diubah pengerja saat membawa main masuk dilihat peninjau, di jalur mana pun.
  (Diganti A4-2, 8 Desember 2026: penyelesaian bentrokan saja tidak lagi
  dilihat peninjau; lihat "Keputusan agenda pendukung".)
- **Agen yang menghilang tidak memacetkan tiket.** `k2 next` menyebutnya
  `STUCK` setelah `stuck_after_minutes`; `k2 release` membebaskan langkahnya;
  `--stopped` menyerahkan tiket kepada pemilik.
- **Tiket yang hanya menunggu pemilik tidak memakai jatah** `max_parallel` dan
  tidak menahan tiket `solo`.
- **Kontrak dibekukan saat mulai.** `Request` dan `Done when` yang berubah di
  tengah jalan ditolak sampai pemilik mengesahkannya dengan `k2 amend`.
- **Gerbang diperketat:** putusan hanya dari peninjau yang dikirim untuk
  langkah itu; lolos butuh satu catatan per butir; `k2 void` wajib menyebut
  pertanyaan yang sudah dijawab dan menaikkan jalur `light` ke `standard`;
  setiap penolakan sesudah yang kedua diajukan lagi kepada pemilik.
- **Ketahanan:** satu berkas tiket rusak tidak mematikan papan; pengaturan
  divalidasi; berkas sisa uji ditoleransi; kunci uji bertahan selama jalan
  ujinya hidup; penulisan keadaan di bawah kunci.

Yang tetap berbasis kepercayaan, dengan sadar: bukti pada `k2 check`, baris
"Red-proof" di jalur `strict` (peninjau `strict` merusak ulang sendiri), dan
kebenaran ID agen yang dicatat. CLI tidak bisa mengenali siapa pemanggilnya.

### Pemeriksaan ulang atas 0.10.0 (12 November 2026)

Peninjau yang sama memeriksa ulang. Dari 19 temuan pertama: 9 teratasi, 10
teratasi sebagian; dan perbaikan 0.10.0 sendiri memasukkan cacat baru. Yang
diubah di 0.11.0:

- **Berkas tak terlacak tidak pernah ditebak sebagai "sisa uji".** Aturan
  artefak di 0.10.0 bisa menyembunyikan berkas sumber yang lupa di-commit,
  sehingga main menjadi merah. Sekarang berkas tak terlacak selalu menghentikan
  serah-terima; proyek yang ujinya meninggalkan berkas harus mengabaikannya
  lewat `.gitignore`.
- **Setiap kali tiket kembali, langkahnya baru.** Peninjau yang dikirim untuk
  langkah sebelumnya tidak lagi dihitung, sehingga putusan tidak bisa
  diberikan atas isi yang belum ia lihat.
- **Segel kontrak mencakup seluruh kontrak**, termasuk tanda batal; centang
  hanya dihitung bila dibuat `k2 check`.
- **Jalur hanya turun atas kata pemilik** (`k2 set ... --force`).
- **Tiket yang berhenti di depan antrean merge menepi.**
- **Kontrak yang berubah saat ditinjau** muncul di papan untuk pemilik;
  `k2 amend` mengembalikan tiket ke pengerjanya.
- Commit merge berjalan di luar kunci papan; hook pencatat agen membaca tiket
  dari "Ticket <id>" dan ID agen dari kolom jawabannya.

**Yang tetap berbasis kepercayaan, dan batasnya.** CLI tidak tahu siapa
pemanggilnya. Seorang pengerja yang melanggar instruksinya masih bisa
menjalankan perintah milik pemilik atau mandor: `k2 amend`, `k2 answer` atas
pertanyaannya sendiri, `k2 agent <id> reviewer <apa saja>` lalu `k2 verdict`,
`k2 set ... --force`, `k2 accept`. Gerbang-gerbang itu menahan kekeliruan,
bukan kesengajaan. Penegakan yang sungguh-sungguh hanya mungkin di luar CLI
(hook yang menolak perintah itu bila dipanggil dari dalam subagen), dan itu
belum dibangun.

### Penjaga peran (keputusan pemilik, 12 November 2026)

Dibangun di 0.12.0 sebagai hook `PreToolUse`. Daftar perintah per peran ada di
`core/cmd-hook.mjs` (`MAY`): pengerja hanya menulis catatan tiketnya dan
`submit`; peninjau hanya `verdict`, `followup`, dan `learn`; planner hanya
menyiapkan antrean; subagen lain hanya membaca; sesi utama tidak dibatasi.

Batasnya: hanya berlaku di Claude Code dengan plugin terpasang; hanya melihat
perintah yang memanggil `k2` lewat alat Bash (agen yang sengaja menyunting
berkas papan langsung, atau memanggil `node core/run.mjs`, tidak tertangkap);
dan belum terbukti di sesi sungguhan.

### Putaran ketiga dan rancang ulang penjaga peran (12 November 2026)

Peninjau menemukan penjaga peran 0.12.0, yang mengurai baris perintah shell,
dilewati bentuk shell biasa (jalur berkutip, `bash -c`, `--force=1`) dan salah
menolak teks yang sekadar menyebut sebuah perintah. Keputusan pemilik: rancang
ulang. Di 0.13.0 hook tidak mengurai apa pun: ia menitipkan peran ke lingkungan
perintah, dan `k2` memutuskan dari argumennya sendiri (`core/roles.mjs`).

Yang juga diperbaiki: commit merge kembali di bawah kunci papan (di 0.11.0 ia
dipindah keluar, sehingga tiket terhitung `done` sebelum commit-nya ada dan
tiket yang bergantung padanya bisa mulai terlalu dini); `k2 void` menolak
menyegel suntingan tangan; pesan untuk berkas tak terlacak menyebut dua jalan
(commit bila dibutuhkan kode atau uji, `.gitignore` bila hanya keluaran) dan
tidak lagi saling bertentangan; segel kontrak hanya mencakup `Request`,
`Done when`, dan `Out of scope`.

Batas penjaga peran yang tersisa, dengan sadar:

- Agen yang sengaja mengosongkan `K2_ROLE`, menyunting berkas papan langsung,
  atau memanggil subagen umum untuk menjalankan `k2`, tidak tertahan.
- Tidak ada pemeriksaan bahwa agen itu memang yang ditugaskan pada tiket itu:
  belum terbukti bahwa ID agen di hook sama dengan ID dari alat `Agent`.
- **Belum terbukti di sesi sungguhan**, dan ada satu risiko yang hanya terlihat
  di sana: awalan `export ...;` bisa membuat Claude Code meminta izin untuk
  perintah yang sebelumnya lolos otomatis. Bila itu terjadi, `role_guard: false`
  di `settings.yml` mematikan penjaga tanpa mencabut plugin.

### Putaran keempat: sesi sungguhan dan 0.13.0 (12 November 2026)

**Terbukti di sesi sungguhan** (tiga tiket di `k2-akunting`): hook pencatat
agen menyala; hook penjaga peran menyala di semua 87 perintah shell subagen
tanpa permintaan izin; ID agen di hook sama dengan ID dari alat `Agent`;
planner bertanya di depan, menandai tiket struktur data `solo`, dan memberi
`blocked_by`; merge mengikuti urutan lolos.

**Belum terbukti:** bahwa Claude Code benar-benar menjalankan perintah yang
sudah diubah hook (dokumentasinya menyebut perubahan tanpa keputusan izin bisa
dibuang di mode auto); hook awal sesi; hook berhenti; jalur tolak, macet, dan
merge tertahan; uji lambat.

Diperbaiki di 0.14.0: tanda kotak masuk ke dalam segel kontrak; `k2` menemukan
papan dari folder mana pun di dalam subagen (`K2_HOME`), sehingga peninjau
tidak lagi menabrak galat dari salinannya; kotak masuk menampilkan semua
langkah pemeriksaan tangan; perintah uji tidak mewarisi peran agen; perintah
yang menunggu papan mengatakannya; pengerja dan peninjau hanya menulis ke
tiket yang ditugaskan kepadanya; jejak tiket mencatat peran dan agen pemanggil,
yang sekaligus menjadi bukti apakah penjaga peran berpengaruh.

### Tahap 3: viewer (12 November 2026)

Keputusan pemilik sebelum dan selama mockup:

13. Antarmuka viewer berbahasa Inggris, sesuai §13. Prosa tiket tetap tampil
    dalam bahasa papan.
14. Kegiatan agen dibaca dari transkrip, dengan cadangan jejak tiket bila
    transkrip tidak ada. Karena itu aturan yang ditunda di keputusan no. 12
    kini masuk `roles/worker.md` dan `roles/reviewer.md`: setiap perintah Bash
    diberi `description` dalam bahasa papan. Aturan ini tidak menggantikan
    aturan lain; ia aturan baru yang sudah dijanjikan.
15. Laporan uji satu per satu (protokol `KERJAAN_TEST_REPORT` di `kerjaan`)
    tidak dibawa. Viewer menampilkan lama uji berjalan, lama sejak keluaran
    terakhir (hijau, kuning setelah semenit, merah setelah lima menit), dan
    ekor keluaran mentahnya.
16. Rupa: gaya sederhana viewer `kerjaan` lama (panel navy, huruf IBM Plex
    Sans Condensed, satu warna per status, terang dan gelap mengikuti sistem),
    dengan tambahan. Lima mockup diperlihatkan; dua yang bertema (barak
    militer hiperrealistis dan HUD futuristik) disukai pemilik dan disimpan di
    `docs/mockups/` untuk kelak menjadi pilihan tema. Tema belum dibangun.
17. Halaman memenuhi layar dan tidak digulir; hanya isi panel yang menggulir.
    Di bawah lebar 1100 piksel halaman kembali menggulir biasa, satu kolom.
18. "Today" dari sketsa awal (selesai hari ini, worktree, giliran uji) pindah
    ke bilah atas sebagai angka kecil, supaya kolom kanan Ruang kendali cukup
    untuk antrean merge dan antrean berikutnya.

Yang dibangun di 0.15.0:

- `k2 view [--port 4322] [--root <folder>] [--lan]` (sejak 0.17.0 juga
  `--depth`, lihat bagian terakhir). Tanpa `--root`, yang
  dipindai adalah folder tempat repo ini berada, sehingga proyek tetangganya
  ikut tampil. Papan baru muncul tanpa restart.
- `viewer/server.mjs` hanya melayani GET, tidak pernah mengambil kunci papan,
  dan tidak menulis apa pun. Tanpa `--lan` ia hanya menjawab di `127.0.0.1`
  dan menolak permintaan dengan nama host lain. `--lan` mencetak alamat
  jaringan dan peringatan bahwa tidak ada kata sandi.
- Yang ditampilkan dihitung dengan modul `core/` yang sama dengan `k2`
  (`inboxItems`, `badges`, `mergeQueue`, `orderedTodo`, `readiness`,
  `occupying`, `stuckFor`). Yang dihitung di halaman sendiri (teks alasan
  antrean, arti baris jejak) tetap bisa menyimpang; tinjauan 0.15.0 menemukan
  tiga tempat seperti itu. Logika worktree yatim dipindah
  dari `doctor` ke `strayWorktrees`, dipakai keduanya.
- Halaman mengikuti papan lewat satu sambungan `text/event-stream`: server
  membandingkan sidik berkas papan tiap detik dan memberi tahu halaman.
- **Letak transkrip dicatat hook yang sudah ada**, bukan hook `SubagentStart`
  baru seperti rencana di §12 dan di serah-terima. Hook pencatat agen
  (`PostToolUse` pada `Agent` dan `SendMessage`) menerima `transcript_path`
  sesi; transkrip subagen ada di sampingnya, di
  `<sesi>/subagents/agent-<id>.jsonl`. Letak itu disimpan di keadaan tiket
  (`worker.transcript`, `reviewer.transcript`). Tata letak ini dilihat pada
  sesi sungguhan `k2-akunting`, tetapi **belum terbukti dari ujung ke ujung**:
  belum ada sesi sungguhan yang berjalan dengan hook 0.15.0.
- Jalan uji meninggalkan `.state/progress/<id>.pid` selama berjalan, supaya
  viewer bisa membedakan uji yang sedang jalan dari keluaran uji yang gagal.

Batas yang diketahui:

- Viewer membaca seluruh papan setiap kali papan berubah. Itu cepat pada 16
  tiket (`k2-akunting`); pada ratusan tiket belum diukur.
- Kolom `done` menampilkan 60 tiket terbaru, sisanya lewat tombol.
- `k2 test <id> -- <perintah>` (jalan uji agen sendiri) tidak meninggalkan
  penanda, jadi tidak tampil sebagai uji berjalan.
- Keluaran uji dan perintah agen bisa memuat rahasia; dengan `--lan` itu
  terbaca oleh siapa pun di jaringan.
- Dengan `parallel_tests: true` tidak ada kunci uji, jadi "test turn" selalu
  `free` walau uji berjalan.

### Tinjauan independen atas 0.15.0 (12 November 2026)

Satu agen peninjau independen memeriksa viewer 0.15.0: tidak ada temuan yang
menghalangi, sembilan yang sebaiknya diperbaiki, dua belas catatan. Keputusan
pemilik: kesembilan temuan dan catatan yang murah diperbaiki di 0.15.1; dengan
`--lan`, viewer hanya menjawab di bawah alamat dan nama mesin ini.

Yang diperbaiki di 0.15.1:

- **Agen macet sampai ke halaman.** Jam ikut dalam sidik papan (`stuckFor`),
  jadi halaman diberi tahu walau tidak ada berkas yang berubah.
- **Viewer tidak lagi menyentuh indeks git.** Pemeriksaan worktree yatim
  memakai `git --no-optional-locks status`.
- **`k2 doctor` kembali melaporkan tautan putus di `.worktrees/`**, tidak
  berhenti dengan galat (regresi 0.15.0).
- **Halaman pulih sendiri** ketika papan yang tadinya tidak terbaca menjadi
  terbaca lagi, dan diberi tahu ketika folder proyek hilang.
- **Arti baris jejak** dipindah ke `viewer/web/trail.js` dan diuji terhadap
  bentuk yang ditulis `core/`: putusan atas integrasi tidak lagi tampil
  "round undefined", alasan merge ditahan dan sebab integrasi tampil.
- **Jeda yang sudah dilepas `k2 go`** tidak lagi ditampilkan sebagai jeda.
- **Satu pengawas per papan**, dipakai bersama oleh semua halaman yang
  mengikutinya, dan git tidak lagi dipanggil tiap detik.
- **`--lan`** menolak nama host yang bukan alamat atau nama mesin ini.
- Catatan: "running" (agen yang bekerja) dan "places" (tiket yang memakai
  tempat, seperti hitungan `k2 next`) kini dua angka; antrean merge hanya
  menyebut agen sedang membawa main masuk bila memang ada agennya; transkrip
  berbentuk tak terduga tidak lagi membuat halaman galat; `--port ""` dan
  argumen tak dikenal ditolak; `HEAD` pada aliran peristiwa selesai; perubahan
  yang tiba selagi halaman memuat tidak hilang; agen yang dicatat ulang dengan
  tangan tetap menyimpan letak transkripnya; `nextActions` tidak lagi dihitung
  untuk halaman yang tidak memakainya.

Uji: setiap temuan ditulis ujinya lebih dulu dan terlihat gagal. Sembilan
mutasi peninjau yang tadinya lolos, ditambah tiga mutasi atas perbaikan baru,
dijalankan pada salinan repo: kedua belasnya kini tertangkap. Satu dari
sembilan mutasi peninjau (pemeriksaan bentuk ID tiket dihapus) tidak diuji:
tiket dicari dengan kecocokan persis, jadi mutasi itu tidak mengubah perilaku.

Batas yang tetap, dengan sadar:

- Panggilan alat yang barisnya lebih dari 256 KB di transkrip tidak terbaca;
  kartu agen jatuh ke jejak tiket sampai panggilan berikutnya.
- Folder proyek yang berupa symlink tidak didaftar.
- Riwayat dan "landed today" memakai zona waktu browser, linimasa memakai
  teks waktu server; keduanya berbeda hanya bila zonanya berbeda.
- Penanda uji berjalan (`.pid`) yang basi dan nomornya kebetulan dipakai
  proses lain akan tampil sebagai uji berjalan; `k2 doctor` belum
  membersihkan folder `progress/`.
- Belum diperiksa siapa pun: halaman di browser sungguhan sesudah perbaikan
  ini, Node 18, hook di sesi Claude Code nyata (termasuk `transcript_path`
  pada `SendMessage`), dan `--lan` dari perangkat kedua.

## Rel ikon di laci tiket (0.15.2)

Diminta pemilik 12 November 2026: di laci tiket, deretan ikon di kiri seperti
activity bar VS Code; satu klik membawa isi ke section-nya. Keputusan pemilik:

- Rel ada di tab **Record** dan **Contract** (Timeline tidak).
- Section yang kosong tidak mendapat ikon, sama seperti section-nya yang tidak
  dirender.
- Angka biru di pojok ikon menghitung entri yang masih terbuka (unseen, open,
  blocking, waiting), sama dengan hitungan "N open" di tab Record. Contract
  tidak punya angka.
- Ikon yang menyala mengikuti posisi gulir; section yang baru diklik tetap
  menyala sampai pembaca menggulir sendiri, supaya section terakhir yang
  pendek tetap bisa ditandai.

Ikon berupa SVG garis buatan sendiri di `app.js`, tanpa pustaka.

## Galangan: ruang kerja 3D (fondasi, 13 November 2026)

Diminta pemilik 12 November 2026: papan yang sama ditampilkan sebagai ruang
kerja 3D dengan karakter yang bekerja, berpikir, berjalan, bingung, dan
menerima pesanan; kamera gaya isometrik yang bisa di-zoom, diputar, dan
mengikuti satu karakter. Gerakannya tidak harus persis mengikuti kejadian
sebenarnya dan boleh tertunda; semua dianggap dikerjakan dengan tangan supaya
terlihat sibuk. Pemerannya boleh lebih dari tiga peran agen.

Keputusan pemilik:

19. **Tema: galangan kapal di pelabuhan kecil.** Yang ditolak: dapur restoran,
    pabrik, pertanian. Rupanya low-poly bergaya, bukan fotorealistis.
20. **Bentuk 3D dari paket aset CC0**, ikut disimpan di repo seperti font.
21. **Cara kerja: fondasinya dikerjakan langsung, sisanya lewat tiket** di papan
    kerjaan2 milik repo ini sendiri, pada sesi baru, setelah rupa fondasi
    disetujui pemilik. (Papan itu belum dibuat.)

22. **Keputusan no. 21 diubah pemilik pada malam yang sama.** Setelah melihat
    fondasinya ("sudah OK banget"), pemilik meminta sisanya diselesaikan malam
    itu tanpa ditunggui. Jalur tiket butuh pemilik (memasang plugin di repo ini
    dan membuka sesi baru), jadi sisanya dikerjakan langsung di sesi yang sama.
    Tafsiran ini milik agen, bukan kata-kata pemilik: bila pemilik tetap ingin
    papan kerjaan2 untuk repo ini, itu belum dibuat.
23. Diminta pemilik saat melihat fondasi: derek tidak boleh bersinggungan
    dengan mercusuar; daftar pemeran bukan deretan tombol bulat yang
    ter-wrap, melainkan (diputuskan agen atas izin pemilik) daftar tegak di
    sisi kiri dengan wajah, nama, dan kegiatan tiap karakter.

Padanan papan ke galangan, seperti yang dibangun:

| Di kerjaan2 | Di galangan |
|---|---|
| tiket pertama kali terlihat selagi halaman terbuka | perahu pos merapat, kurir membawa pesanan ke rak |
| backlog | gulungan di rak ORDERS (12 tempat) |
| backlog → todo | juru gambar mengambil gulungan, menggambar, memasangnya di papan |
| todo | gulungan di papan QUEUE, menurut urutan antrean (8 tempat) |
| todo → in_progress | mandor membawa gulungan ke dok kosong; lunas diletakkan |
| in_progress, review | kapal di satu dari empat dok; ukuran kapal dari jumlah kriteria |
| agen worker sedang bekerja | tukang dok itu memalu; keterangannya langkah terakhir agen dari transkrip |
| kriteria terpenuhi | lambung makin tinggi (juga merayap naik selama agen bekerja) |
| uji berjalan | lampu di tiang dok: hijau, kuning setelah semenit tanpa keluaran, merah setelah lima |
| agen macet | tukang atau inspektur menggeleng, balon "?" |
| pertanyaan menunggu pemilik | tukang duduk menunggu dengan balon "?" |
| agen reviewer sedang bekerja | inspektur berkeliling lambung itu |
| ditolak | inspektur memberi "✗"; lambung turun lagi |
| lulus | inspektur memberi "✓"; layar dan bendera dipasang |
| giliran pertama di antrean merge | operator derek bersiap meluncurkan kapal itu |
| landed (done) | kapal meluncur ke air dan berlabuh; empat kapal terbaru tinggal, yang tertua berlayar pergi |
| cancel | lambung dibongkar tukangnya, atau gulungannya dibawa kurir ke tumpukan kayu |
| kotak masuk pemilik berisi | bendera di dekat mercusuar (satu per butir, paling banyak lima); penjaga memberi isyarat |

Aturan yang dipegang: galangan boleh tertinggal dari papan, tidak pernah
mendahuluinya. Tiap tiket dibawa selangkah demi selangkah ke tempat yang
disebut papan; bila seorang pemeran sudah ditunggu tiga pekerjaan, tokennya
langsung diletakkan tanpa cerita. Tiket yang mundur (misalnya dari todo ke
backlog) juga langsung diletakkan. Di luar itu para pemeran mengerjakan
pekerjaan kecil yang tidak menyebut tiket apa pun, supaya galangan tetap hidup
ketika papan sepi.

Yang dibangun (0.16.0):

- Halaman `/p/<proyek>/space`, dengan tautan "Shipyard" di bilah atas. Hanya
  GET. Model dan three.js boleh disimpan browser sehari; yang lain tetap
  `no-store`.
- `viewer/web/space/`: `plan.js` (arti papan di galangan; murni, diuji di
  Node), `director.js` (token tiap tiket, dok, jangkar, dan koreografi tiap
  langkah), `cast.js` (sepuluh pemeran: pekerjaan dari sutradara, lalu tugas
  menurut papan, lalu pekerjaan kecil), `actor.js` (satu karakter), `world.js`
  (pelabuhan, kapal yang tumbuh dari lunas, rute jalan), `main.js` (kamera,
  daftar pemeran, kartu tiket, sambungan ke papan), `faces.js` (wajah tiap
  pemeran, digambar sekali), `demo.js` (papan karangan).
- Klik seorang pemeran atau barisnya di daftar kiri untuk mengikutinya; klik
  kapal atau gulungan untuk kartu tiketnya, dengan tautan ke laci tiket.
- `?demo`: papan karangan di dalam halaman, untuk menonton galangan ketika
  papan asli sepi. Halaman menyebut dengan jelas bahwa itu demo.
- three.js 0.170.0 (MIT) di `viewer/web/space/three/`; model dari tiga paket
  Kenney (CC0: Mini Characters, Pirate Kit, Watercraft Kit) di
  `viewer/web/space/kits/` beserta lisensinya, hanya berkas yang dimuat
  (dijaga uji). Seluruh folder sekitar 4,8 MB. CLI tetap tanpa dependensi.

Batas, dengan sadar:

- Empat dok. Tiket kelima yang sedang berjalan menunggu sebagai gulungan di
  papan antrean sampai ada dok kosong.
- Rak memuat 12 gulungan dan papan antrean 8; sisanya tidak digambar (jumlah
  di bilah atas tetap benar).
- Kapal tidak mengingat doknya antar-muat-ulang: saat halaman dibuka, tiap
  tiket langsung diletakkan di tempatnya tanpa cerita.
- Planner tidak terlihat bekerja sebelum tiket pindah ke todo: papan tidak
  mencatat kapan planner sedang berjalan.
- Karakter berjalan menurut lajur dan satu jalan; mereka bisa saling menembus.
- Lambung yang "merayap naik" selama agen bekerja adalah hiasan, bukan ukuran
  kemajuan; yang terukur hanya kriteria yang terpenuhi.

Yang dilihat berjalan, semuanya di Chrome tanpa kepala (1512×860; lebar 430
hanya untuk fondasi):

- mode demo: seluruh siklus, termasuk peluncuran, kartu tiket, bendera;
- papan sungguhan (papan sementara yang digerakkan `k2`): tiket baru datang
  lewat perahu pos, `start` membawa tiket ke dok dan tukangnya bekerja begitu
  `k2 agent` mencatat worker, `land` meluncurkan kapalnya.

Belum dilihat: browser sungguhan dengan tetikus, HP sungguhan, Safari, mesin
tanpa GPU, sesi kerjaan2 sungguhan (langkah agen dari transkrip asli, uji
berjalan, penolakan, agen macet, pertanyaan), dan papan besar.

### Dua tinjauan independen atas galangan (13 November 2026)

Tinjauan pertama (fondasi): tidak ada yang menghalangi, delapan yang sebaiknya
diperbaiki. Diperbaiki: uji daftar model kini mencakup semua model dan menolak
berkas yang tidak dimuat; barang yang dibawa berbagi satu geometri; sambungan
yang putus dibaca ulang dan dikatakan di halaman; fokus papan ketik tidak
hilang saat memilih pemeran; lengan tidak lagi terulur tanpa barang; pos kerja
dan barang digeser dari lajur jalan; empat belas model tak terpakai dibuang;
model dan three.js boleh disimpan browser. Juga label kanvas, `aria-live`,
petunjuk sentuh, dan bingkai kamera yang dihitung ulang saat layar diputar.

Tinjauan kedua (papan menggerakkan galangan): satu yang menghalangi, empat yang
sebaiknya diperbaiki; semuanya diperbaiki dan diberi uji, dan lima mutasi atas
perbaikannya tertangkap:

- **Dua tiket yang mulai bersamaan bisa mendapat dok nomor −1** dan kapalnya
  tak terlihat. Dok kini diambil saat itu juga.
- Tiket yang hilang dari satu pembacaan papan tidak lagi dilupakan lalu datang
  ulang sebagai pesanan baru; ia dilupakan setelah empat detik tidak ada.
- Tiket yang selesai tanpa pernah mendapat dok langsung berlabuh, tidak
  merebut dok dari yang sedang dikerjakan.
- Inspektur menggilir semua kapal yang punya reviewer.
- `director.js` tidak lagi mengimpor adegan, sehingga diuji di Node dengan
  galangan dan pemeran tiruan.

Yang dibiarkan, dengan sadar: rak dan papan antrean yang penuh tidak memberi
tanda ada lebihnya; kapal yang sudah berlayar pergi tidak kembali bila tiket
selesai terbaru dibuka lagi; vonis yang jatuh selagi tokennya sedang dibawa
tidak ditampilkan; peta bayangan digambar ulang tiap bingkai. Lambung yang
merayap naik selama agen bekerja melebihi yang dikatakan papan; peninjau
menyerahkannya kepada pemilik untuk diputuskan.

## Viewer mencari papan lebih dalam (0.17.0)

Diminta pemilik: `k2 view` hanya menemukan papan satu tingkat di bawah
`--root`; ia ingin kedalaman bisa diatur, paling banyak tiga tingkat, dan
`.gitignore` dihormati.

- `k2 view --depth <1|2|3>`. Tanpa `--depth` tetap satu tingkat, seperti
  sebelumnya. Nilai lain ditolak dengan pesan.
- Folder yang diabaikan git tidak menjadi proyek. Yang ditanya adalah git
  sendiri (`git check-ignore`), sekali untuk tiap repositori yang melingkupi
  folder berpapan itu, jadi semua aturan git berlaku (`.gitignore` bertingkat,
  `.git/info/exclude`, pengecualian global). Repositori di atas `--root` tidak
  ditanya. `.gitignore` di folder yang bukan repositori tidak berarti apa-apa,
  sama seperti bagi git.
- Folder tersembunyi dan `node_modules` tidak dimasuki; symlink tidak diikuti.
- Nama proyek tetap nama foldernya, karena nama itulah alamat halamannya. Dua
  folder bernama sama: yang paling dekat dengan `--root` yang tampil, yang lain
  tidak. Kartu di halaman depan menampilkan letak proyek yang lebih dalam.
- Pencarian tiga tingkat di folder kerja pemilik memakan sekitar 70 ms, maka
  server mengingat letak papan yang sudah ditemukan dan baru mencari lagi bila
  papan itu hilang; daftar papan di halaman depan selalu mencari ulang.

## Galangan memutar linimasa (tiket 261113190702)

Keputusan pemilik 24 dan 33 (`docs/galangan-tahap2.md`) mengganti dua hal dari
bagian "Galangan" di atas:

- Galangan tidak lagi membandingkan keadaan papan dari satu pembacaan ke
  pembacaan berikutnya. Ia memutar linimasa tiap tiket: tiap kejadian satu
  adegan, berurutan per tiket, dengan jamnya sendiri. Sampai 30 detik
  tertinggal adegan diputar biasa; lebih dari itu dipercepat sampai 4 kali;
  lebih dari 5 menit tertinggal galangan langsung diletakkan di keadaan
  sekarang tanpa cerita (jawaban pemilik atas Q1 tiket itu). Halaman yang baru
  dibuka tetap mulai dari keadaan sekarang.
- Lambung tidak lagi merayap naik selama agen bekerja. Ia bergerak hanya
  ketika kriteria terpenuhi, dicabut, atau dibatalkan.

Kejadian yang belum punya adegan di 0.16.0 dilewati, dan tiket yang mundur
tetap langsung diletakkan (Q2 dan Q4). Rinciannya, beserta batasnya, ada di
`docs/galangan-padanan.md` bagian "Linimasa".

## Perencana dan meja todo di galangan (tiket 261113190704)

Keputusan pemilik 26 (`docs/galangan-tahap2.md`) mengganti dua baris padanan
di bagian "Galangan" di atas (backlog → todo, dan todo):

- Juru gambar (Draughtsman) menjadi Naval Architect, dengan karakter yang
  sama. Selama papan mencatat planner bekerja ia membaca di papan pesanan;
  selama ada pertanyaan planner yang menunggu pemilik ia memakai "?", dan di
  antara dua giliran planner ia tetap di papan pesanan, diam, sampai semuanya
  terjawab (Q1). Adegan menggambar di meja DRAWINGS dibuang; meja itu tinggal
  tempatnya saat senggang (Q4).
- Papan QUEUE diganti meja todo. Tiket yang pindah ke todo hampir bersamaan
  dibawa dalam satu jalan (Q3) dan berjejer menurut urutan antrean: 8 di baris
  depan, 8 di baris belakang, sisanya tidak digambar (Q5). Baris belakang
  untuk tiket yang menunggu tiket lain (`blocked_by` belum landed, atau
  karena tiket solo); tiket yang dijeda pemilik tetap di depan (Q2).

Rinciannya, beserta batasnya, ada di `docs/galangan-padanan.md` bagian
"Perencana dan meja todo".

## Galangan: tukang menjemput tiketnya, dok mengikuti `max_parallel` (tiket 261113190705)

Keputusan pemilik 27 dan 28 (`docs/galangan-tahap2.md`) dan jawaban pemilik di
tiket itu mengganti dua hal dari bagian "Galangan" di atas:

- Foreman tidak lagi mengantar gulungan ke dok. `k2 start` hanya menyiapkan
  dok (papan nama dipasang, Foreman menyapa tukangnya). Saat worker tercatat
  dikirim, tukang dok itu sendiri menjemput gulungannya dari meja todo, dan
  lunas baru diletakkan sesudah ia kembali.
- Dok tidak lagi selalu empat. Jumlahnya sama dengan `max_parallel`: satu
  sampai enam dalam satu baris, tujuh sampai sepuluh dalam dua baris dengan
  baris belakang digeser setengah langkah, paling banyak sepuluh. Pulau ikut
  membesar. Bila semua dok terisi, tiket berikutnya menunggu sebagai gulungan.
  Bila `max_parallel` diturunkan, dok yang masih berisi kapal tinggal sampai
  kapalnya pergi.

Rinciannya, beserta batasnya, ada di `docs/galangan-padanan.md` bagian "Tukang
menjemput tiketnya" dan "Dok mengikuti `max_parallel`".

## Board menjadi halaman utama viewer (tiket 261127180101)

Keputusan pemilik, 27 November 2026: halaman proyek di viewer yang dibuka tanpa
`?tab=` menampilkan Board, bukan Ruang kendali. Ini mengganti §12 soal "Ruang
kendali (halaman utama)".

- Urutan tab di bilah atas tetap Control room, Board, History.
- Alamat Board tidak memuat `?tab=` (tab bawaan tidak ditulis); Control room
  memakai `?tab=control`, History `?tab=history`; `?tab=board` lama tetap
  membuka Board.
- Control room dan History tetap ada; rencana membuangnya ditunda (tiket
  261127174101).

## Pertanyaan ke pemilik tertulis, satu per satu (tiket 261202100301)

Keputusan pemilik, 2 Desember 2026: dialog pilihan memang cepat, tetapi
pemilik melewatkan banyak hal, terutama keputusan yang tidak ia pahami. Mulai
kini setiap pertanyaan ke pemilik (baris `OWNER`, pertanyaan perencana, isi
kotak masuk, keputusan lain) diajukan **tertulis dalam prosa, satu per satu**,
tanpa dialog pilihan, kecuali pemilik meminta bentuk lain. Ini mengganti
"setiap keputusan lewat dialog pilihan, rekomendasi di urutan pertama".

- Rekomendasi dan alasannya lebih dulu, lalu akibat tiap pilihan; istilah,
  singkatan, dan nama aturan yang mungkin tidak dikenal pemilik dijelaskan,
  dengan contoh bila perlu.
- Yang menghalangi pekerjaan ditanyakan lebih dulu; yang menunggu gelombang
  atau tiket berikutnya ditahan sampai mendekati antrean.
- Pemilik bertanya balik: mandor menjawab dari kode atau tiket apa adanya
  (bukan dari ingatan), lalu mengulang pertanyaan semula.
- Jawaban dicatat dengan kata-kata pemilik lewat `k2 answer`. Jawaban yang
  berubah dicatat dengan `k2 answer` lagi: jawaban lama dicoret
  (`~~→ ...~~ changed below`) dan yang baru ditandai `→ changed:`. Bila
  pertanyaannya menahan pekerjaan yang sudah dibangun, perubahan itu wajib
  menyebut `--agrees` atau `--differs`, dan `--differs` mengembalikan tiket ke
  pengerjanya seperti jawaban pertama.

## Mandor menjelaskan mulai dari situasi (tiket 261202104501)

Keputusan pemilik, 2 Desember 2026: pemilik berulang kali tidak paham
penjelasan mandor karena dibuka dengan kode internal (nomor tiket, nomor
pertanyaan, kode aturan), memakai istilah tanpa penjelasan, dan meminta
setuju sebelum pemilik paham. Standar untuk setiap pertanyaan, laporan, dan
penjelasan ke pemilik:

- Urutan: situasi dalam kata biasa dengan satu contoh nyata dari kode, tiket,
  atau tampilan; akibat tiap pilihan; rekomendasi dan alasannya; satu
  pertanyaan. Ini mengganti "rekomendasi dan alasannya lebih dulu" dari
  tiket 261202100301; bagian lain tiket itu tetap.
- Benda disebut dengan namanya; nomor tiket dan kode aturan tidak pernah
  menjadi pembuka. Istilah dijelaskan saat pertama dipakai. Satu pesan satu
  gagasan: laporan tidak digabung dengan pertanyaan.
- Pemilik tidak paham: jelaskan ulang dari awal dengan contoh lain (bukan
  versi lebih pendek), tunjukkan bentuk nyatanya di kode atau tiket bila
  diminta, lalu ulangi pertanyaan yang sama; jangan lanjut sebelum paham.
- Lima kasus nyata beserta perbaikannya ada di
  `skills/kerjaan2/explaining.md`, dibaca bila perlu.
- Keputusan pemilik, 7 Desember 2026 (tiket 261202104501 Q1): anggaran teks
  aturan naik dari 6.000 menjadi **6.250 kata**, dan `explaining.md` ikut
  dihitung; uji anggaran menghitung setiap berkas di `skills/kerjaan2/`. Ini
  mengganti angka 6.000 di §9; tidak ada aturan lain yang dipangkas.
- Perencana dan pekerja menulis `k2 ask` dengan situasi dan contoh, akibat
  tiap pilihan, lalu rekomendasi, agar bisa dipahami tanpa membaca tiketnya.

## Audit kemampuan berdasarkan pemakaian nyata (tiket 261208081901)

Atas permintaan pemilik, 8 Desember 2026, sebelum kerjaan2 diterbitkan dan
diganti namanya: setiap kemampuan (aturan di skill dan peran, perintah `k2`,
jenis catatan, jalur, hook, gerbang, viewer) dinilai dari pemakaiannya di 13
papan, yaitu 665 tiket yang masuk main setelah dua papan salinan dibuang.
Laporannya `docs/audit-kemampuan.md`; angkanya dihitung ulang dengan
`node docs/audit/hitung.mjs`, dan keluaran yang dipakai laporan disimpan di
`docs/audit/hasil-2026-12-08.txt`.

Audit ini tidak mengubah keputusan apa pun di dokumen ini. Laporan berakhir
dengan empat belas keputusan untuk pemilik (K1–K14), diurutkan dari yang
paling berdampak; setiap keputusan yang diambil dicatat di bagian baru dokumen
ini dan dikerjakan lewat tiketnya sendiri. Penggantian nama menunggu
keputusan-keputusan itu, supaya yang dibuang tidak ikut diganti namanya.

## Definisi ulang kerjaan2 (8 Desember 2026, tiket 261208184401)

Pada 8 Desember 2026 pemilik dan pialang mendefinisikan ulang kerjaan2 dari
dasar, butir demi butir. Bagian ini menuliskan hasilnya supaya sesi mana pun
membacanya tanpa akses ke dokumen claude.ai-nya. **Sumber lengkapnya:
`docs/audit/definisi-ulang-2026-12-08.md`**, salinan dokumen "Definisi ulang
kerjaan2" (revisi 43, diambil 8 Desember 2026); bila bagian ini dan sumber
berbeda, sumber yang benar. Bagian ini hanya mencatat; tiap keputusan
dikerjakan lewat tiketnya sendiri, dan keputusan yang belum punya tiket
ditandai begitu. Seperti bagian lain: bagian yang lebih akhir mengganti yang
lebih awal. Keputusan di bawah yang bertentangan dengan bagian lama
menyebutkan bagian lama itu; penggantiannya berlaku sejak tiketnya masuk main.

### Apa dan gunanya

Disepakati pemilik, 8 Desember 2026.

- **Apa.** Cara bagi satu orang untuk menyerahkan banyak pekerjaan
  pengembangan kepada agen AI, selama berhari-hari atau berminggu-minggu, lalu
  menerima kembali perubahan yang sudah diperiksa dan digabung dengan aman,
  dengan jejak yang bisa dibaca.
- **Gunanya.** Pemilik hanya memutuskan hal yang memang hanya bisa ia
  putuskan. Sisanya berjalan sendiri: dikerjakan, diuji, direview, dan
  digabung.

### Masalah bila tidak dipakai

Disepakati pemilik, 8 Desember 2026. Pemilik bekerja langsung dengan satu
sesi Claude; untuk satu perubahan kecil itu cukup. Untuk puluhan pekerjaan
muncul lima masalah:

- Konteks hilang saat sesi diringkas atau ditutup.
- Dua pekerjaan saling menimpa di berkas yang sama.
- Tidak ada yang memeriksa hasil terhadap permintaan awal.
- Asumsi yang dibuat agen hilang tanpa jejak.
- Pemilik harus mengingat sendiri apa yang sudah dan belum selesai.

Prinsip pemilik: skill dibuat se-lite mungkin; aturan yang berlebihan atau
terlalu spesifik dibuang. Setiap kemampuan harus menjawab satu masalah di atas
atau satu kebutuhan pemilik. Tidak ada agen yang menyenangkan pemilik dengan
mengorbankan kebenaran, termasuk mandor: setiap agen boleh dan wajib
menyatakan keberatan, menolak, atau mengusulkan alternatif yang lebih baik,
dengan alasannya.

### Kemampuan inti dan hasil audit

Sumber menyebut "sembilan belas kemampuan" (butir 1–6 dari pemilik, butir 7–19
tambahan pialang dari yang sudah ada), lalu menambah butir 20 dan 21 dari
pemilik; jadi dua puluh satu. Semuanya diaudit satu per satu oleh pemilik pada
8 Desember 2026.

| # | Kemampuan | Status audit |
|---|---|---|
| 1 | Pekerjaan dibagi ke banyak subagent, sehingga token sesi mandor hemat dan satu sesi bisa berjalan berjam-jam | Dipertahankan |
| 2 | Setiap ide bisa dicatat dulu dan dikerjakan pada waktu yang tepat; yang tidak relevan lagi dibatalkan | Dipertahankan |
| 3 | Setiap agent bekerja di worktree sendiri | Dipertahankan |
| 4 | Pekerjaan bisa dihentikan dan dilanjutkan kapan saja; yang tertinggal menunggu di in_progress atau review | Dipertahankan (digabung dengan butir 13) |
| 5 | Target jelas: semua yang di todo siap dikerjakan | Dipertahankan |
| 6 | Reviewer independen memeriksa sebelum pekerjaan dinyatakan selesai | Dipertahankan |
| 7 | Antrean tidak menunggu pemilik: worker membangun pilihan yang ia rekomendasikan dan mencatat asumsinya; hanya tiket itu yang tertahan sebelum digabung | Disederhanakan |
| 8 | Satu kotak masuk untuk semua yang menunggu pemilik: pertanyaan, asumsi, cek manual, tindak lanjut | Disederhanakan |
| 9 | Proses sebanding risiko: lajur light, standard, strict | Dipertahankan |
| 10 | Gerbang dipaksa alat saat submit: tes dijalankan pada hasil gabungan dengan main | Dipertahankan |
| 11 | Antrean merge: tiket digabung satu per satu, main terbaru dibawa masuk dulu | Dipindah ke agenda butir 4 |
| 12 | Peran dijaga alat: agent tidak bisa menjalankan perintah milik pemilik atau mandor | Dipertahankan |
| 13 | Keadaan tersimpan di disk: sesi mandor boleh diringkas atau diganti | Digabung ke butir 4 |
| 14 | Planner menyiapkan antrean dari backlog: memecah, mengurutkan, menyiapkan pertanyaan | Sebagian diaudit (14a, 14b di bawah) |
| 15 | Kontrak tiket (Request, Done when) bisa diperiksa orang non-teknis | Dipertahankan |
| 16 | Jejak per tiket: siapa mengerjakan apa, keputusan, putusan review | Dipertahankan |
| 17 | Pelajaran antartiket dibagikan ke agent berikutnya | Disederhanakan |
| 18 | Viewer: papan, agent yang sedang bekerja, dan replay, dibaca di browser | Dipindah ke agenda butir 4 |
| 19 | Pertanyaan ke pemilik tertulis, satu per satu, dimulai dari situasi | Dipertahankan |
| 20 | Planner memecah tiket yang terlalu besar (lebih dari 8 butir Done when) per hasil yang bisa dicoba sendiri | Dipertahankan |
| 21 | Tiket baru lahir dari tiket yang sudah selesai: saran tindak lanjut reviewer dijadikan tiket | Disederhanakan |

Keputusan per butir (semua pemilik, 8 Desember 2026):

- **1.** Dipertahankan. Dua pemborosan dipangkas: mandor tidak lagi mencatat
  agen dengan tangan, dan papan tahu bahwa agen masih menunggu tesnya sendiri.
  Masukan pemilik: perlu satu cara standar yang aman menjalankan tes di
  latar belakang tanpa macet, dimulai dari kriteria kode tes yang menyebabkan
  macet dan solusinya. Tiket 261208091101, 261113211001, 261202135501.
- **2.** Dipertahankan, dengan pencatatan ide dibuat ringan: judul dan latar
  belakang berisi kata-kata pemilik; permintaan dan Done when ditulis saat
  tiket menuju todo. Pialang tidak memperlebar ide pemilik dengan
  tambahannya sendiri, kecuali yang layak, ditandai sebagai usulan pialang,
  dan disebut kepada pemilik. Tiket 261208093001.
- **3.** Dipertahankan apa adanya; menurut pemilik worktree sudah bekerja
  cukup baik. Kerja paralel dibahas di A4-1. Tanpa tiket.
- **4.** Dipertahankan dan digabung dengan butir 13: pekerjaan bisa dihentikan
  dan dilanjutkan karena keadaannya tersimpan di disk, bukan di ingatan sesi.
  Tanpa tiket.
- **5.** Dipertahankan apa adanya. Tanggung jawab pemilik: menjawab pertanyaan
  yang dititipkan planner lewat mandor, dicatat di tiket sebelum masuk todo.
  Semua tiket di todo dianggap pemilik sudah jelas dan siap. Tanpa tiket.
- **6.** Dipertahankan, dengan satu perubahan: menjalankan ulang tes yang
  sudah lulus saat submit tidak lagi dihitung sebagai bukti. Aturan lain
  tetap: membaca tes baru, menjalankan perilaku langsung, sabotase lalu tes
  (wajib di strict). Ide terkait: video langkah fitur oleh reviewer. Tiket uji
  reviewer, 261208134101.
- **7.** Disederhanakan. Jalur pertanyaan tetap. Asumsi tetap dicatat di
  tiket tetapi tidak menunggu konfirmasi; asumsi teknis hanya untuk
  reviewer; asumsi yang menyentuh hal bisnis disampaikan ringkas dalam kata
  sehari-hari saat tiket masuk main. Tiket asumsi, 261208132801.
- **8.** Disederhanakan. Kotak masuk tetap satu. Cek manual hanya untuk
  butir yang disetujui pemilik saat perencanaan; yang tidak dijawab dalam
  beberapa hari ditutup sebagai "tidak diperiksa". Tiket cek manual,
  261208134101. Masih terbuka: pemilik bertanya apakah setiap tiket selesai
  perlu langkah cek yang jelas (sekarang hanya ada untuk butir bertanda
  (owner)); belum diputuskan.
- **9.** Dipertahankan apa adanya: tiga lajur, tanpa catatan tambahan
  (reviewer strict sudah wajib menulis apa yang ia sabotase). Ide terkait
  untuk agenda butir 3: agen tester yang menulis tes dari kontrak tanpa
  melihat kode (tiket agen tester). Agen tester tetap wacana, tidak
  diimplementasikan langsung; bila kelak dipakai, ditawarkan per tiket oleh
  mandor atau planner seperti lajur, bekerja paralel di dalam in_progress
  tanpa kolom baru.
- **10.** Dipertahankan apa adanya. Bukti terkuat: 322 dari 1.477 jalan uji
  merah saat submit; 6 hasil gabungan rusak tertahan saat masuk main. Tanpa
  tiket.
- **11.** Dipindah ke agenda butir 4 bersama kerja paralel (A4-1, A4-2).
- **12.** Dipertahankan apa adanya. Pagar peran untuk menangkap kekeliruan
  agen, bukan mengejar jalan memutar yang disengaja; saran tindak lanjut soal
  celah `exec` ditolak. Tanpa tiket.
- **14a.** Sasaran planner ditentukan pemilik lewat pialang, berupa tiket
  tertentu atau satu tujuan; planner boleh mengusulkan tambahan atau
  menyatakan keberatan dengan alasan. **14b.** Planner mengurutkan:
  dipertahankan apa adanya. Kata pemilik: "kita tidak perlu menambah-nambah
  hal yang memang sejauh ini sudah terbukti berjalan dengan baik." Tanpa
  tiket.
- **15.** Kontrak tiket dipertahankan apa adanya, dengan penyesuaian dari
  butir 2 (kontrak lengkap ditulis saat menuju todo) dan butir 8 (butir
  (owner) hanya dengan persetujuan pemilik). Tanpa tiket.
- **16.** Jejak per tiket (catatan di tiket dan log langkah) dipertahankan apa
  adanya. **16b.** Catatan serah-terima worker dipertahankan; reviewer
  membacanya sebagai klaim yang harus diuji, bukan bukti. Tanpa tiket.
- **17.** Pelajaran dirawat berdasarkan relevansi lewat audit terpisah dari
  pengerjaan, ditawarkan mandor saat pelajaran melewati sekitar 400 kata;
  mandor merekomendasikan per pelajaran, pemilik menyetujui secara
  keseluruhan; memori Claude proyek ikut diaudit di sesi yang sama. Tanpa
  tiket di sumber.
- **19.** Dipertahankan selamanya. Kata pemilik: "bertanya satu persatu bisa
  memancing saya untuk fokus dan bertanya lebih detail dibandingkan mode
  opsi. Ini harus tetap begini selamanya." Penyempurnaan: hanya keputusan
  bisnis yang ditanyakan (tiket 261208132801).
- **20.** Dipertahankan, dengan aturan fondasi planner dipertajam: potongan
  yang berbagi berkas tidak dipisah; bagian bersama menjadi tiket fondasi
  lebih dulu, atau potongannya tetap satu tiket. Contoh asal: nukitu
  261207045603. Tanpa tiket di sumber.
- **21a.** Saran tindak lanjut dipisah menurut jenis temuan: cacat langsung
  menjadi tiket backlog ringkas dengan kalimat asal di latar belakang; saran
  perbaikan tetap ditawarkan lewat kotak masuk. **21b.** Hanya reviewer yang
  menulis saran tindak lanjut; temuan worker di luar tiketnya disalurkan lewat
  laporannya kepada mandor, lalu dipisah dengan cara yang sama. Tanpa tiket di
  sumber.

Pengetahuan urutan (pemilik, 8 Desember 2026): urutan datang dari informasi
di dalam tiket backlog itu sendiri, tanpa berkas tambahan. Ketergantungan
pasti ditulis di `blocked_by` dan `related`; pengetahuan yang bersifat saran
ditulis sebagai catatan pialang bertanda di latar belakang tiket. Catatan ikut
pergi saat tiketnya selesai atau dibatalkan. Diterapkan pada 26 tiket backlog
hari itu.

### Prinsip peran

Disetujui pemilik, 8 Desember 2026. Setiap agen yang menilai wajib
menyuarakan keberatan, dengan alasan dan alternatifnya; pemilik yang
memutuskan. Tidak ada agen yang menolak sepihak, kecuali dua hal yang memang
tugasnya.

| Peran | Menyuarakan keberatan | Boleh menghentikan atau menolak |
|---|---|---|
| Mandor | Ya, langsung kepada pemilik | Tidak; keputusan di pemilik |
| Planner | Ya, lewat usulannya kepada mandor, diteruskan kepada pemilik | Tidak; paling jauh menyarankan tiket tidak masuk todo |
| Worker | Tidak soal layak tidaknya tiket; hanya bertanya atau mencatat asumsi untuk hal yang ambigu | Ya, berhenti bila pekerjaan tidak mungkin atau melanggar aturan proyek, atau bila surveinya menemukan URUTAN atau BERTENTANGAN (bagian "Survei sebelum kode") |
| Reviewer | Lewat saran tindak lanjut untuk hal di luar tiket | Ya, menolak hasil kerja |

### Model per peran

Disetujui pemilik, 8 Desember 2026 (tiket 261208104301).

| Peran | Model |
|---|---|
| Mandor | Model sesi pilihan pemilik; usulan pialang Opus |
| Planner | Opus, dikunci |
| Reviewer | Opus, dikunci |
| Worker standard | Sonnet, dicoba sambil diukur tingkat penolakan reviewer (sekarang 15,6%) |
| Worker strict | Opus |
| Worker light | Sonnet (sudah begitu) |

Pelajaran dari nukitu 261207045603 (ditolak tiga kali): pertanyaan worker
kepada pemilik sudah ada sebelum penyerahan pertama, tetapi baru dijawab
setelah putaran keempat, dengan pilihan yang direkomendasikan worker.
Penolakan yang bergantung pada pertanyaan pemilik sebaiknya berhenti sampai
pemilik menjawab (tiket 261208104302).

### Catatan untuk peran planner

Kekhawatiran pemilik (8 Desember 2026) tentang cara planner memilih tiket dari
backlog, mengurutkan tiket di todo yang siap dikerjakan, dan memutuskan tiket
mana yang aman berjalan paralel. Pemilik juga ingin planner bisa menyatakan
keberatan atas sebuah tiket, menolaknya, atau mengusulkan alternatif yang
lebih baik. Jalur keberatan planner dicatat sebagai ide di tiket 261208102901.
Hasilnya sebagian sudah diputuskan di butir 14a, 14b, dan 20 di atas serta
A4-1 di bawah.

### Interaksi pemilik

Disepakati dalam definisi ulang, 8 Desember 2026:

1. Ide masuk backlog: pemilik menyampaikan ide.
2. Masuk todo: pemilik menyetujui usulan planner dan menjawab pertanyaannya.
   Keputusan pertama pemilik.
3. Selama dikerjakan: pertanyaan worker (menahan merge) dan asumsi worker
   (tidak menahan).
4. Setelah masuk main: cek manual dan saran tindak lanjut.
5. Pengecualian: tiket dihentikan worker, kontrak diubah di tengah jalan,
   tiket diterima walau ditolak reviewer.

Angka audit: rata-rata 4,44 hal per tiket menunggu pemilik; 98% asumsi
dikonfirmasi; 70% cek manual tidak pernah dijawab. Dibahas di butir 7 dan 8.
Catatan terbuka untuk agenda butir 4: menurut pemilik, backlog jarang
disentuh lagi karena tidak terlihat dan tidak ada yang mengingatkan; belum
diputuskan.

### Enam status

Disetujui pemilik, 8 Desember 2026: enam status dipertahankan, tanpa status
baru.

| Status | Artinya | Cara masuk |
|---|---|---|
| backlog | Ide yang dicatat: judul, latar belakang dengan kata-kata pemilik, ditambah catatan pialang yang layak dan ditandai | Pialang atau planner; cacat dari tindak lanjut reviewer langsung masuk |
| todo | Jelas, siap, berurutan; kontrak lengkap | Planner, setelah pemilik menyetujui usulannya |
| in_progress | Dikerjakan worker di worktree-nya | Hanya `k2 start` |
| review | Diperiksa reviewer, menunggu pemilik, atau siap masuk main; tiga lampu di kaki kartu | Hanya `k2 submit` |
| done | Sudah masuk main | Hanya `k2 land` |
| cancel | Diputuskan tidak dikerjakan, dengan alasan; disimpan supaya ide yang pernah ditolak tidak muncul lagi tanpa diketahui | Dengan alasan; tiket yang sedang berjalan hanya dengan kata pemilik |

### Keputusan agenda pendukung (agenda butir 4)

Semuanya pemilik, 8 Desember 2026.

- **A4-1, kerja paralel.** Paralel dipertahankan; dua tiket berjalan
  bersamaan hanya bila planner mencatat alasan bahwa keduanya tidak saling
  mengganggu; kunci tes dihapus per proyek begitu tes proyek itu terisolasi
  (`parallel_tests: true`, mis. Docker dan `K2_SLOT`). Dasar: porsi waktu
  tiket untuk tes 1–23%, sisanya kerja agen. Pencegah proses menggantung,
  prioritas tinggi: hook menolak pola yang pasti menggantung, batas waktu
  wajib di setiap jalan tes, deteksi macet lebih cepat. Board baru menanyakan
  apakah tes proyek terisolasi. Tiket: tidak disebut di sumber.
- **A4-2, pemeriksaan ulang setelah penggabungan.** Reviewer hanya dikirim
  ulang bila worker mengubah sesuatu di luar penyelesaian bentrokan (76 dari
  76 pemeriksaan ulang lolos). Kata pemilik: "saya suka kalau bisa
  mempercepat proses, meskipun berisiko". **Mengganti** keputusan 0.10.0 di
  bagian "Tinjauan independen atas 0.9.0" ("apa pun yang diubah pengerja saat
  membawa main masuk dilihat peninjau, di jalur mana pun"). Tiket
  261208175101. Arti "hanya bentrokan" (jawaban pemilik atas Q1 tiket itu,
  8 Desember 2026): dinilai mesin per berkas; hasil worker hanya boleh
  berbeda dari penggabungan otomatis git di berkas yang tadinya bentrok, dan
  cabang hanya bertambah commit penggabungan main sejak commit yang lolos.
  Perubahan lain di dalam berkas yang bentrok ikut lolos tanpa reviewer;
  risiko itu diterima pemilik. Tanpa `test_command` reviewer tetap dikirim.
  Setiap integrasi mencatat di `## Decisions` tiket dan di jejaknya apakah
  reviewer dilewati dan alasannya.
- **A4-3, galangan 3D.** Dipisah dari paket utama menjadi semacam plugin yang
  membaca data viewer yang sama; dikerjakan saat menyusun repo baru. Kata
  pemilik: galangan "adalah gimmick saja dan has nothing todo with project at
  all"; kelak ingin versi lain selain galangan. Bahan yang ada: tema yang
  pernah ditolak (dapur restoran, pabrik, pertanian) di blueprint, dan mockup
  barak militer dan HUD futuristik di `docs/mockups/`. Tanpa tiket.
- **A4-4, viewer.** Semua tampilan viewer dibangun sebagai kulit di atas satu
  sumber data yang sama, tanpa kerangka plugin yang rumit; Board ikut
  terpasang di paket utama; galangan dan tema lain tambahan opsional. Ide
  terkait: viewer menyala sendiri tanpa dijalankan manual; sesi khusus
  perbaikan tampilan Board. Tanpa tiket di sumber.
- **A4-5, anggaran kata.** Dihitung per pembaca, termasuk pelajaran,
  **menggantikan** batas total 6.250 kata (§9 dan keputusan 7 Desember 2026,
  tiket 261202104501 Q1; dan angka 6.000 di tabel awal). Contoh: mandor 2.500
  kata, setiap brief agen 1.500 kata. Tiketnya dikerjakan lebih dulu dari
  kelima belas tiket teks aturan, yang kini menunggunya lewat `blocked_by`
  (nomor tiket tidak disebut di sumber).
- **A4-6, setelan dan field.** `labels` dibuang; `strict_paths` ditanyakan
  saat papan dibuat, bersama pertanyaan isolasi tes; `worktree_teardown` dan
  `priority` dipertahankan. Tanpa tiket di sumber.

Catatan viewer dari sumber: tampilan uji yang berjalan sudah ada sejak 0.15.0
di tab Control room (lama berjalan, lama sejak keluaran terakhir dengan warna
hijau, kuning, merah, dan ekor keluaran); batasnya, hanya uji dari submit dan
merge yang tampil, uji agen lewat `k2 test` tidak, dan Control room bukan lagi
tab pertama sejak 27 November (audit K11 mengusulkan satu halaman Board).
Viewer tes "seperti defragment cakram" yang diminta pemilik ada di Skeleto
(tiket skeleto 261204091907, masuk main 4 Desember 2026), belum pernah dilihat
pemilik. Pemilik: viewer tes ini seharusnya milik kerjaan2, karena ia sering
merasa proses macet di in_progress tanpa tahu apa yang terjadi dan ingin ikut
memantau; kerjaan2 mengambil alih cara kerjanya, kelak juga untuk tester
(tiket viewer tes, nomor tidak disebut di sumber).

### Serah-terima antar sesi mandor

Pemilik, 8 Desember 2026: semua yang penting dicatat ke disk saat itu juga
(ide ke backlog, pertanyaan tertunda ke tiketnya, saran pialang ke tiket,
preferensi pemilik ke memori). Saat pemilik bilang "pindah sesi", mandor
memastikan tidak ada yang tertinggal hanya di percakapan dan memberi kalimat
pembuka untuk sesi baru. Tanpa penebak persen konteks, tanpa `handoff.md`.
Tanpa tiket di sumber.

### Arah: repo baru dan nama baru

- **Repo baru** (pemilik, 8 Desember 2026): hasil audit menjadi repo baru,
  bukan tambalan pada kerjaan2. Bagian yang sudah bekerja baik diambil dari
  kerjaan2 lalu ditulis ulang lebih optimal, satu per satu. kerjaan2 tetap
  berjalan dan tidak dirusak selama repo baru dikerjakan. Urutan: repo baru
  dikerjakan setelah semua tiket perbaikan kerjaan2 dari audit ini selesai;
  tiket-tiket itu dikerjakan di kerjaan2.
- **Kebocoran terhadap Claude** untuk repo baru: inti dirancang netral
  (prinsip 7), tetapi `k2 next` mencetak istilah alat Claude Code
  (`subagent_type`, `SendMessage`, `run_in_background`), papan membaca nomor
  sesi dari variabel lingkungan Claude Code, `k2 history` menyarankan
  `claude --resume`, dan nama model di setelan adalah nama model Claude.
  Dicatat sebagai tiket "Inti k2 netral terhadap Claude Code" (nomor tidak
  disebut di sumber).
- **Nama baru: prioritasnya diturunkan oleh pemilik (8 Desember 2026)**;
  belum diputuskan, dan penggantian nama tidak menghalangi apa pun di atas.
  Bahan: kriteria (menjelaskan kegunaan, mudah diucapkan, perintah CLI pendek
  tanpa bentrok, tersedia di GitHub, npm, dan marketplace plugin); calon dari
  pemilik `agent-tickets` (perintah `at` bentrok dengan `/usr/bin/at`;
  alternatif `tix`) dan `agents-ticket`, serta `foreman`; nama kerja sementara
  kerjaan3.

## Papan menanyakan isolasi tes dan `strict_paths`; `labels` dibuang (tiket 261208174501)

Keputusan pemilik 8 Desember 2026 (A4-1, A4-6, dan Q1, Q2 tiket ini):

- `k2 init` tetap tidak bertanya (ia dijalankan mandor di shell) dan tetap
  menulis nilai aman `parallel_tests: false` dan `strict_paths: []`, tetapi
  setelan itu kini dicatat **belum dijawab**: `settings.yml` mendapat daftar
  `answered:` (kosong di papan baru). Selama sebuah nama belum ada di daftar
  itu, `k2 next` mencetak satu baris `OWNER  settings.yml: ...` yang
  menjelaskan dalam kata biasa arti "terisolasi" (tes di dua worktree bisa
  berjalan bersamaan tanpa berbagi port, basis data, atau berkas, mis. lewat
  `K2_SLOT` atau Docker) dan arti `strict_paths`, masing-masing dengan contoh.
  Teks mandor tidak berubah: baris itu sampai ke pemilik lewat jalur `OWNER`
  yang sudah ada. Hook awal sesi tidak membawanya.
- Selama belum dijawab, papan bekerja seperti sebelumnya: tes antre satu
  kunci, tidak ada path strict.
- Papan lama tidak punya `answered:` sama sekali, jadi juga ditanya, sekali
  per papan, di sesi proyeknya sendiri (Q2). Setelan papan proyek lain tidak
  diubah dari sini.
- Daftar yang ditanyakan ada di satu tempat (`OWNER_SETTINGS` di
  `core/board.mjs`), sehingga pertanyaan setelan lain (mis. model per peran,
  tiket 261208104301) cukup menambah satu entri.
- `labels` dibuang dari tiket baru: `k2 new --labels` ditolak, `k2 set`
  tidak lagi menerimanya, viewer tidak menampilkannya. Tiket lama yang
  memuatnya tetap terbaca, dan baris `labels:`-nya dipertahankan saat `k2`
  menulis ulang tiket itu (tidak ada data yang dibuang diam-diam).
- `worktree_teardown` dan `priority` tetap. `worktree_teardown` justru
  dibutuhkan untuk mematikan container per worktree; ini **menggantikan**
  usulan audit K12 untuk membuangnya.

## Model per peran dikunci (tiket 261208104301)

Keputusan pemilik 8 Desember 2026 (Q1, Q2 tiket ini). Mengganti tabel "Model
per peran" di atas: sesi yang dibuka dengan Sonnet membuat planner dan
reviewer ikut turun tanpa disadari, jadi bawaannya dikunci.

- Bawaan (kode dan `settings.yml` dari `k2 init`): `model_planner: opus`,
  `model_reviewer: opus`, `model_worker: sonnet` (lajur standard),
  `model_worker_light: sonnet`, dan setelan baru `model_worker_strict: opus`.
  Semua bisa diubah per proyek, termasuk ke `inherit`. Mandor tetap model
  sesi yang dipilih pemilik.
- Worker standard dicoba dengan Sonnet; tingkat penolakan reviewer (15,6%
  dari tiket yang ditinjau, `docs/audit-kemampuan.md` [C3]) diukur ulang.
- Papan lama yang masih menulis `inherit` ditanya sekali lewat baris `OWNER`
  `k2 next` yang sama dengan pertanyaan `parallel_tests` dan `strict_paths`
  (entri `models` di `OWNER_SETTINGS`), sampai `models` ada di `answered:`.
  Papan baru sudah memegang bawaan baru dan tidak ditanya. Setelan papan
  mana pun, termasuk papan repo ini, tidak diubah oleh tiket ini.
- Hook `agent-sent` mencatat `model` (nilai parameter `model` pada alat
  Agent, atau `inherit` bila tidak diberikan) pada peristiwa `agent` di jejak
  tiket, supaya `docs/audit/hitung.mjs` kelak menghitung penolakan per model.
  Tidak ada tampilan baru.

## Anggaran kata per pembaca (tiket 261208180501)

Keputusan pemilik, 8 Desember 2026 (audit K5 di `docs/audit-kemampuan.md`,
agenda A4-5, jawaban Q1 sampai Q3 tiket ini). Yang dijaga adalah beban baca
satu agen dalam satu langkah; jumlah seluruh berkas boleh bertambah.

- **Mandor**: `skills/kerjaan2/SKILL.md` dan setiap berkas di sampingnya
  (`explaining.md`), paling banyak **2.500 kata**.
- **Setiap brief agen** (worker, reviewer, planner): `agents/<peran>.md`
  ditambah blok `roles/<peran>.md` yang dipilih `k2 brief` untuk setiap
  gabungan jalur dan mode, paling banyak **1.500 kata**. Uji memilih blok
  dengan fungsi yang sama dengan `k2 brief`. Brief reviewer di jalur light
  tidak dihitung karena jalur light tidak punya peninjau.
- **Pelajaran** (`lessons.md`, dicetak untuk worker dan planner) mendapat
  jatah tetap **400 kata** di atas 1.500 itu, dijaga oleh audit pelajaran
  (tiket 261208162001), bukan oleh uji anggaran.
- **Aturan yang menggantikan aturan lama wajib menghapus yang lama**; aturan
  baru murni boleh ditambahkan selama setiap pembacanya di bawah batas.

**Mengganti**: angka 6.000 kata di §9 dan di tabel awal (baris 7), catatan
keputusan 7 Desember 2026 tentang 6.250 kata (bagian "Mandor menjelaskan
mulai dari situasi", tiket 261202104501 Q1), dan kebiasaan "aturan baru
menyebut aturan yang digantikannya" (bagian paket perbaikan kecil dari
`kerjaan`).

## Perintah yang tidak pernah berakhir (tiket 261202135501)

Pemilik, 8 Desember 2026: "perlu ada satu cara standard yang aman bagi
worker untuk membuat tes background yang berjalan dan anti macet." Yang
dibayar mahal adalah **waktu**: agen yang menunggu sesuatu yang tidak akan
datang tampak sibuk berjam-jam. Penjaganya mesin, berlapis tiga, karena
aturan teks terbukti diabaikan.

### Kriteria: pola yang membuat perintah tidak pernah berakhir

Agen menjalankan perintah di shell tanpa papan ketik, dan tidak ada yang
menekan Ctrl-C. Perintah yang menunggu sesuatu dari luar menunggu selamanya.

1. **Membaca papan ketik tanpa sumber.** `cat` atau `tee` tanpa berkas,
   tanpa pipa, tanpa `<` atau heredoc menunggu ketikan yang tidak datang.
   Contoh nyata: skeleto, 2 Desember 2026, tiket 261201203304. Pekerja
   menulis `...; git diff skills | head; cat > /tmp/x 2>/dev/null; k2 test
   261201203304 ...`. `cat` menggantung, `k2 test` sesudahnya tidak pernah
   jalan, Claude Code memindahkan perintah itu ke latar, pekerja menjalankan
   tes lagi secara terpisah dan menyerahkan tiket enam menit kemudian; perintah lama
   tetap "running" sampai dihentikan dengan tangan. **Inilah kasus yang
   dilihat pemilik** ("tes tidak mengeluarkan keluaran karena skripnya
   menggantung, tetapi semua pekerjaan worker sudah selesai"): bukan server
   yang tidak ditutup, melainkan `cat` tanpa sumber yang menjadi sisa
   setelah penyerahan (pola 5). Pola yang sama di kerjaan2, 18 November
   2026, tiket 261118121501 (`pkill -f "cat$"` untuk menghentikannya).
   *Solusi:* pengait menolak perintah itu sebelum jalan; berkas ditulis
   dengan heredoc.
2. **Putaran cek-dan-tidur yang menunggu berkas atau proses.** `until [ -s
   out ]; do sleep 5; done`, `until grep -q "^# fail" out; do sleep 5;
   done`, `until ! pgrep -f "k2 submit"; do sleep 5; done`. Bila penulis
   berkas sudah mati atau barisnya tidak pernah tercetak, putaran hidup
   selamanya. Contoh nyata: nukitu, 7 Desember 2026 (kejadian 1 audit):
   empat putaran hidup 1,5 sampai 3 jam, satu pekerja tertahan 3,5 jam;
   pencatat-keuangan, 15 November 2026, tiket 261115105301: enam putaran
   seperti itu mengelilingi satu `k2 submit`. *Solusi:* pengait menolak
   `while`/`until` berisi `sleep` yang tidak menghitung (`-lt`, `((`,
   `$SECONDS`, `seq`); `tail -f` dan `watch` ditolak juga. Agen tidak perlu
   menunggu sendiri: `k2 test` dan `k2 submit` dijalankan di latar depan dan
   selalu berakhir; yang terlanjur pindah ke latar ditunggu lewat
   pemberitahuan selesainya, dan hasilnya bisa ditanyakan lagi dengan `k2
   test <id> --last`.
3. **Menunggu giliran tes tanpa batas.** Kunci tes bersama boleh ditunggu
   sampai 3 jam, dan dipegang selama proses tes masih hidup, juga bila k2
   yang memulainya sudah mati. Contoh nyata: nukitu, 7 Desember 2026: `k2
   test` hanya sempat mencetak "waiting for the test lock"; pesan itu ada di
   23% transkrip agen (audit, [M-testLockWait]). *Solusi:* tunggu giliran
   dibatasi dua kali batas jalan tes (Q2), lalu berakhir dengan "TESTS NOT
   RUN" yang jelas; jalan tes yang ditinggal k2-nya dihentikan oleh
   pengawasnya sendiri, dan yang lolos dari itu dihentikan oleh penunggu
   berikutnya setelah tenggat yang ditulis di kunci.
4. **Proses atau server yang tidak ditutup.** Tes yang membuka server,
   pengamat berkas, atau pewaktu tanpa menutupnya membuat proses tes tidak
   pernah berakhir, juga bila semua tesnya lulus (`node --test` menunggu
   selama ada pegangan terbuka). Server yang dijalankan di latar juga
   tertinggal setelah tes selesai. Contoh nyata: kerjaan2, 18 November
   2026, tiket 261118121501: server coba `serve.mjs` tertinggal dan harus
   dimatikan dengan `pkill`; pelajarannya ("beri --test-timeout supaya uji
   yang menunggu selamanya tidak menggantung") ada di `lessons.md`.
   pencatat-keuangan, 15 November 2026, tiket 261115105301: satu jalan tes
   lulus setelah 7.064 detik, padahal jalan sehatnya 15 sampai 20 menit;
   penyebabnya tidak lagi bisa dilacak (keluaran jalan yang lulus dibuang).
   *Solusi:* setiap jalan tes punya batas waktu `test_timeout_minutes`
   (bawaan 15, Q1). Tes berjalan dalam kelompok proses sendiri; saat batas
   tercapai seluruh kelompok dihentikan, hasilnya "gagal: batas waktu", dan
   bila keluarannya menyatakan lulus, pesannya menyebut "lulus tetapi tidak
   berakhir: ada yang masih terbuka". Setelah setiap jalan, juga yang lulus,
   sisa kelompoknya dihentikan.
5. **Perintah sisa yang menggantung setelah pekerjaan diserahkan.** Perintah
   yang sudah pindah ke latar (pola 1 sampai 4) tetap hidup setelah agen
   melapor; panel tetap "running", dan Claude Code menganggap agen masih
   punya pekerjaan. Contoh nyata: kasus skeleto di pola 1; nukitu, 7
   Desember 2026: satu pekerja baru menyerahkan tiket begitu keempat
   putarannya dimatikan. *Solusi:* pola 1 dan 2 tidak bisa dimulai lagi;
   jalan tes berakhir sendiri paling lambat di batas waktu, dan berhenti
   bersama k2 yang memulainya; peran tetap menyuruh menghentikan semua yang
   dimulai sebelum melapor.

### Cara standar

`k2 test <id>`, `k2 test <id> -- <perintah>`, `k2 test <id> --dir <salinan>`
dan `k2 submit <id>` adalah satu-satunya cara agen menjalankan tes, di latar
depan dengan batas waktu terpanjang. Setiap jalan berakhir dengan **lulus**,
**gagal**, atau **gagal karena batas waktu** yang disebut jelas. `k2 test
<id> --last` menjawab bagaimana jalan terakhir tiket itu (atau bahwa ia
masih berjalan, dengan keluarannya sejauh ini), untuk agen yang sempat
berhenti dan kehilangan keluarannya. Pelaksananya `core/testrun.mjs`:
proses kecil yang memegang jam, karena k2 sendiri sinkron.

- **Batas waktu kena** (Q2): tes dihentikan paksa dengan semua turunannya,
  kunci langsung berpindah ke yang antre (tanpa coba ulang otomatis),
  kejadiannya dicatat di jejak tiket (`timeout`, terlihat di `k2 history`)
  dan muncul di `k2 inbox` selama tiket masih dikerjakan; worker
  menyelidikinya sendiri. Kedua kalinya untuk tiket yang sama (dihitung
  sejak `k2 retry` terakhir), tiket berhenti dan menunggu pemilik, dan
  pekerjanya boleh berakhir tanpa ditahan hook. Jalan tes milik agen sendiri
  (`--` dan `--dir`) ikut dihitung: itu tetap tes tiket ini.
- **Pengait** (Q3) memeriksa setiap perintah Bash agen kerjaan2 (worker,
  reviewer, planner), juga di papan yang mematikan `role_guard`, dan menolak
  pola 1 dan 2 dengan alasan dan petunjuk ke cara standar. Teks dalam tanda
  kutip dan isi heredoc dibuang dulu, sehingga pesan commit atau catatan
  tiket yang menyebut pola itu tidak ikut ditolak.
- **Deteksi macet** (Q4): `stuck_after_minutes` bawaan turun dari 60 ke 30.

### Yang tidak dikenali pengait, dan alasannya

Pengait bukan pengurai shell; yang berikut lolos, dan batas waktu tes yang
menangkapnya bila terjadi di dalam tes:

- Pola di dalam `sh -c "..."`, `bash -c`, `eval`, atau skrip berkas: isi
  tanda kutip dan berkas tidak dibaca (membaca berkas di setiap perintah
  mahal, dan kutipan juga berisi teks biasa).
- Program lain yang membaca masukan bila tanpa berkas (`grep pola`, `sort`,
  `wc`, `read`, `python3` tanpa skrip): sah dipakai dengan pipa atau berkas,
  dan membedakannya butuh tahu setiap opsi setiap program.
- Editor dan pager yang menunggu orang (`git commit` tanpa `-m`, `git rebase
  -i`, `less`): bergantung pada setelan mesin; tidak terlihat di papan.
- Putaran yang menunggu tanpa `sleep`, atau `sleep` yang sangat panjang:
  Claude Code sendiri menolak `sleep` panjang di latar depan.
- Proses tes yang memisahkan diri dari kelompoknya (`setsid`, daemon): tidak
  ikut dihentikan; k2 yang dimatikan dengan SIGKILL bersama pengawasnya
  meninggalkan tes yang hidup sampai penunggu berikutnya melewati tenggatnya.

## Serial sebagai bawaan, paralel dengan alasan tercatat (tiket 261127131301)

Keputusan pemilik 8 Desember 2026 (A4-1, dan Q1, Q2 tiket ini). Bahan: dua
hari di papan nukitu dengan `max_parallel: 2`, tempat tiket yang menyentuh
berkas sama, berkas catatan bernomor urut, dan aturan "satu tiket di `src/`"
bentrok karena `k2 next` mengisi setiap ruang kosong.

- **Serial bawaan.** `k2 next` tidak menyuruh `START` sebuah tiket selagi
  tiket lain sedang dikerjakan, walau `max_parallel` masih ada ruang. Tiket
  yang hanya menunggu pemilik (ditahan, berhenti, ditolak dua kali) tidak
  dihitung; tiket yang lolos dan menunggu merge dihitung, karena belum masuk
  main. `k2 start` menolak dengan aturan yang sama.
- **Pasangan di `queue.yml`** (Q1, ide pemilik): bagian `together:` berisi
  pasangan atau kelompok tiket, masing-masing dengan alasan satu kalimat
  (`  - <id> <id>: <alasan>`). Tiket mulai di samping tiket lain hanya bila
  setiap tiket yang sedang dikerjakan satu pasangan atau satu kelompok
  dengannya. Ditulis lewat `k2 queue set ... --together "<id> <id>: <alasan>"`
  (berulang; menggantikan seluruh bagian, `none` mengosongkannya; tanpa opsi
  itu bagian lama dipertahankan, karena pasangan tiket yang sedang dikerjakan
  tetap berlaku). `k2 queue` dan `k2 status` menampilkannya; `queue.yml`
  lama tanpa bagian itu terbaca sebagai tanpa pasangan.
- Saat tiket menunggu karena aturan ini, `k2 next` mencetak satu baris
  `WAIT` yang menyebut tiket yang ditunggu (hanya untuk tiket pertama yang
  menunggu begitu, agar daftar todo panjang tidak membanjiri keluaran).
  Tiket di belakangnya yang berpasangan tetap boleh mulai; tiket berjeda
  yang menunggu menghentikan pencarian, seperti jeda biasa.
- **Jejak.** Saat tiket dimulai, alasan setiap pasangan atau kelompoknya
  disalin ke `Decisions` tiket itu. Pasangan berlaku sampai tiketnya masuk
  main: `k2 land` mengeluarkan tiket itu dari setiap pasangan (kelompok
  tetap untuk anggota lain), begitu pula pindah ke `backlog` atau `cancel`.
  `k2 doctor` melaporkan pasangan yang menyebut tiket yang tidak lagi di
  todo atau sedang dikerjakan.
- **Makna baru.** `max_parallel` hanya batas atas, bukan target yang diisi.
  `touches` adalah perkiraan planner untuk menilai pasangan, bukan janji.
  `solo` dan `blocked_by` tidak berubah. Tiket `k2 quick` berjalan satu per
  satu kecuali pemilik, lewat mandor, menulis pasangan dengan cara yang sama.
- **Aturan khusus proyek** (Q2): tidak ada setelan baru (path eksklusif,
  berkas catatan bersama) dan tidak ada peringatan di `k2 quick`/`k2 new`.
  Aturan seperti "satu tiket di `src/`" ditulis di `CLAUDE.md` proyek dan
  dibaca planner saat menilai pasangan. Berkas catatan bersama bernomor urut
  sebaiknya memakai nomor yang tidak bisa bentrok (mis. berawalan nomor
  tiket); aturan penomorannya urusan proyek.
- Planner menulis pasangan saat menyusun antrean, juga terhadap tiket yang
  sedang dikerjakan; teks lama "tiket yang sekadar menyentuh berkas sama
  boleh berdampingan, antrean merge yang menyelesaikannya" dibuang dari
  peran planner.

## Audit pelajaran dan memori, terpisah dari pengerjaan (tiket 261208162001)

Keputusan pemilik (8 Desember 2026, audit K4/N9, P17, Q1 tiket ini):

- Pelajaran (`lessons.md`) dirawat menurut **relevansi**, bukan jumlah kata.
  Batas 60 baris dibuang (Q1 A): `k2 learn` tidak lagi membuang pelajaran
  tertua; pelajaran hanya hilang lewat audit.
- `k2 next` di `IDLE` menambah satu baris yang menawarkan audit beserta jumlah
  kata pelajaran selama pelajaran lebih dari **400 kata** (cara hitung sama
  dengan brief). Batas itu pemicu, bukan pemotong. Pemilik juga bisa meminta
  audit kapan saja.
- Pialang menilai tiap pelajaran (masih relevan, basi, digabung, atau dipindah
  ke dokumen proyek) dengan alasan satu baris; pemilik menyetujui secara
  keseluruhan dan hanya menilai satu per satu yang menyentuh cara kerja
  pemilik atau aturan bisnis. Hasilnya diterapkan pialang dengan menyunting
  `lessons.md` lalu `k2 commit-board`; tidak ada perintah baru.
- Memori Claude proyek (`~/.claude/projects/<proyek>/memory/`, fitur Claude
  Code, bukan milik papan) diaudit di sesi yang sama. Pembagian: pelajaran
  untuk agen pekerja (jebakan proyek), memori untuk sesi pialang (cara kerja
  dan preferensi pemilik); satu fakta di satu tempat.

**Mengganti**: "berkasnya dibatasi ±60 baris" di bagian peran dan "dibatasi
ukurannya" di tata letak `.kerjaan2/`.

## Jalur utama dulu, kasus pinggir menjadi utang teknis (tiket 261210125601)

Keputusan pemilik, 10 Desember 2026, dari brainstorming di tiket ini. Kata
pemilik: "Kerjakan UseCase 1 sampai 10 sampai selesai beserta test yang
sederhana. Untuk test yang lebih dalam bisa ditunda sampai semua UseCase
selesai." Sisa kasus pinggir yang kompleks "seharusnya bisa menjadi bagian
dari tech debt. Dan bisa dikerjakan disaat saya tidur." Arahnya: "Mungkin ini
semua adalah tentang menyederhanakan done when."

- **Sederhana** berarti jalur utama setiap use case jalan, untuk orang biasa
  yang melakukan hal biasa, dan tidak merusak yang sudah jalan.
  Implementasi hanya yang dibutuhkan jalur utama; satu tes per butir
  `Done when` yang membuktikan hasilnya, dan tes lama tetap lulus.
- **Tiga pertanyaan penilaian.** Kasus di luar `Done when` dibangun sekarang
  hanya bila (1) jalur utama gagal tanpanya, atau (3) menundanya memaksa
  membongkar yang sudah dibangun (bentuk data, antarmuka): cukup jangan
  menutup pintunya. (2) Kerusakan permanen atau tak terlihat (uang, data,
  akses) ditanyakan ke pemilik per kasus, "sekarang atau ditunda?", sebagai
  pertanyaan memblokir; pemilik menolak "tahap" aplikasi yang tetap
  ("tahapan ini tidak bisa dinyatakan dengan 2 atau 3 fase saja"). Selain
  itu kasusnya ditunda: worker melaporkannya di `Outside the ticket` dengan
  langkahnya, tidak membangunnya.
- **Pemecahan berseri.** "Pemecahan tiket adalah tanggung jawab bersama."
  Planner memecah fitur sebelum mulai: tiket pertama skenario positif; kasus
  pinggir dan skenario negatif menjadi tiket lanjutan, satu per kelompok
  kasus sejenis (bukan satu per kasus: tiap tiket punya biaya tetap), yang
  menunggu di backlog. Worker tidak membuat tiket; reviewer menolak hanya
  bila butir `Done when` tidak terpenuhi atau buktinya palsu, sesuatu yang
  sudah jalan menjadi rusak, atau aturan proyek dilanggar. Cacat pada kasus
  pinggir menjadi tindak lanjut cacat (`k2 followup <id> defect`), bukan
  penolakan. Contoh: penolakan putaran 1 tiket 261210123801 karena dua
  penulisan langka ("1. A.\n2.B.") kini menjadi tindak lanjut.
- **Tautan dua arah.** Syarat pemilik: "untuk setiap ticket tech-debt yang
  lahir dari implementasi tiket sebelumnya yang ditunda, harus bisa ada
  reference link-nya". Tiket lanjutan buatan planner mencatat `related` di
  kedua tiket dan membuka Background-nya dengan baris "Lahir dari <id>."; tindak
  lanjut lewat `k2 followup` sudah tertaut dua arah.
- **Pemilik memutuskan kapan utang teknis diantrekan** (misalnya sekaligus
  sebelum tidur). Usulan dua reviewer dengan satu "pematah" (tiket Nukitu
  261210101302) cocok untuk seri utang teknis itu, bukan untuk tiket jalur
  utama.
- Lane strict tetap membuktikan tes yang ada bisa gagal (red-proof); aturan
  jalur utama berlaku di semua lane (asumsi A1 tiket ini).

**Mengganti**: aturan worker "Follow every way out to its end (cancel, back,
the error path); a rule over many cases is tested per case"; alasan menolak
peninjau "a real bug in the changed code" (keputusan 7 di atas); aturan
planner "an input nobody validated or an error nobody handled needs a `Done
when` line" dan "an error case nobody described" sebagai celah yang harus
ditutup.

## Survei sebelum kode: URUTAN dan BERTENTANGAN menghentikan worker (tiket 261210101301)

Asalnya usulan sesi Nukitu (10 Desember 2026): satu planner membuat 31 tiket
dalam 4 detik, tiket uang dijadwalkan sebelum tiket Kontrak yang menjadi
sumber angkanya, dan worker tetap membangun karena aturan "jangan berhenti
menunggu pemilik". Di lab, survei dulu menemukan urutan yang salah dalam
2 menit tanpa kode. Kata pemilik, 10 Desember 2026, lewat mandor: tiket ini
"dijalankan sekarang"; pesan Nukitu menyebut usulannya sudah disetujui
pemilik. Bahwa perubahannya hanya untuk dua hasil di bawah ini adalah asumsi
A1 tiket ini, belum dilihat pemilik.

- **Langkah pertama worker adalah survei**, hanya membaca: aturan proyek,
  tiket dengan `Done when` dan `Decisions`-nya, kode yang akan disentuh, dan
  tiket terkait lewat `k2 ls` / `k2 show`.
- **Dua hasil menghentikannya.** URUTAN: ada yang harus masuk lebih dulu,
  dengan bukti `berkas:baris`. BERTENTANGAN: dua butir `Done when`, atau satu
  dengan `Out of scope`, tidak mungkin terpenuhi bersamaan. Worker tidak
  menulis kode, mencatat `k2 decide <id> "Survey: ORDER|CONFLICT — <alasan,
  bukti>"`, lalu melaporkan `STOPPED — <alasan>`. Mandor menjalankan
  `k2 release <id> worker --stopped` seperti biasa: tiket menunggu pemilik
  tanpa memakai tempat, dan antrean jalan terus.
- Selain itu worker bekerja seperti biasa; hasil LANJUT tidak dicatat.
- Ditunda ke tiket lanjutan: `k2 flag` yang mengembalikan tiket ke planner
  (261210154102), dan hasil PERTANYAAN, keputusan bisnis yang tak bisa
  dibatalkan tidak lagi dibangun dengan tebakan (261210154103). Sampai itu
  dikerjakan, tabel di bagian 5 tetap berlaku untuk keraguan lain.

**Mengubah**: "Pengerja tidak pernah berhenti menunggu" (bagian 5) dan
baris Worker di tabel keberatan (bagian "Definisi ulang kerjaan2"); aturan
worker "Report `STOPPED` only when the work is truly impossible" dan pesan
pengait `SubagentStop` yang sama; langkah 1 worker "Read the project's own
rules ..., then only as much code as the change needs".

## Tiket masuk main dengan tesnya sendiri (tiket 261210153001)

Kata pemilik, 10 Desember 2026, dalam brainstorming tiket 261210125601:
"Saya merasa lebih worthed untuk menjalankan test penuh secara berkala
daripada setiap kali merge. [...] Tiket hanya menjalankan test yang
terisolasi saja, tidak menyeluruh. Jika ini diterapkan, tentunya akan
mempercepat pekerjaan suatu tiket." Sasarannya: "1 tiket bisa jalan under 5
menit". Data mandor dari log 12 papan: dari sekitar 1.970 jalan tes penuh,
hanya 7 kali tiket yang lulus sendirian rusak setelah digabung tanpa konflik
git.

- **Worker menyebut perintah tes tiketnya** saat menyerahkan:
  `k2 submit <id> --tests "<perintah>"`. Perintah itu membuktikan butir
  `Done when` dan menjalankan tes bagian yang disentuh. `k2` mencatatnya di
  jejak tiket (kejadian `tests`) dan memakainya lagi untuk submit
  berikutnya, `k2 test <id>`, integrasi setelah main bergerak, dan `k2 land`,
  sampai worker menyebut perintah lain.
- **Hanya perintah itu yang dijalankan**, saat diserahkan dan saat masuk
  main, pada isi yang persis akan masuk (sidik jari isi seperti sebelumnya).
  Bila main bergerak, perintah yang sama dijalankan pada isi gabungan; merah
  berarti tidak ada yang digabung dan tiket kembali ke worker-nya. Merah
  saat diserahkan berarti tiket tidak diserahkan.
- **Tanpa `--tests`, tes penuh** (`test_command`) seperti dulu (asumsi A1
  tiket ini, bisnis).
- **Reviewer** membaca perintah itu di brief-nya, beserta bahwa ia lulus
  pada isi yang ditinjau, dan menilai apakah ia membuktikan setiap butir
  `Done when` dan menguji bagian yang disentuh.
- `k2 history` menampilkan perintah tiket dan perintah setiap jalan tes.
- Tes penuh berkala yang ditawarkan mandor dikerjakan di tiket 261210154101
  (bagian "Tes penuh berkala, ditawarkan mandor").

**Mengganti**: janji "Yang masuk main selalu persis isi yang ujinya lulus"
(bagian "Jaminan saat merge") menjadi "lulus tes tiketnya sendiri", juga
komentar kode yang sama di `k2 land` ("Nothing enters main but content the
tests passed on, exactly").

## Tes penuh berkala, ditawarkan mandor (tiket 261210154101)

Kata pemilik, 10 Desember 2026, dalam brainstorming tiket 261210125601:
"Saya merasa lebih worthed untuk menjalankan test penuh secara berkala
daripada setiap kali merge. Jadi foreman bisa menawarkan kepada user.
Mungkin bisa diberikan batasan jumlah tiket tertentu sehingga bisa
mentrigger untuk mengingatkan. Tapi ini hanya sebatas mengingatkan saja,
bukan memaksakan atau otomatis jalan." Pasangan bagian "Tiket masuk main
dengan tesnya sendiri": kerusakan di bagian yang tidak diuji tes tiket
terlihat di sini.

- **Hitungan**: tiket yang masuk main sejak tes penuh terakhir yang lulus,
  dibaca dari garis commit main sendiri (commit merge `k2 land` yang
  berjudul nomor tiket, induk pertama saja). Tiket yang masuk main dengan
  tes penuh (tidak menyebut `--tests`) dihitung sebagai tes penuh yang lulus
  pada saat itu, sehingga papan lama mulai dari nol.
- **Batas**: setelan papan `full_test_every`, bawaan 5 (asumsi A1 tiket ini,
  bisnis); 0 berarti tidak pernah ditawarkan. Papan tanpa `test_command`
  tidak ditawari.
- **Tawaran** hanya di baris `IDLE` `k2 next` (asumsi A2, bisnis; tidak
  sebelum rilis, k2 tidak tahu kapan proyek merilis): jumlah dan nomor
  tiketnya, lama tes penuh terakhir, dan dua perintah. Mandor menyampaikannya
  ke pemilik; `k2 next` sendiri tidak pernah menjalankan tes.
- **Hanya atas persetujuan pemilik**: `k2 full-test`, milik mandor (penjaga
  peran menolaknya untuk worker, reviewer dan planner). Ia menjalankan
  `test_command` di pohon utama, pada main seperti yang di-commit (ditolak
  bila pohon utama di cabang lain, di tengah merge, atau ada perubahan
  berkas terlacak di luar papan), dengan batas waktu tes yang sama, sambil
  memegang kunci land supaya main tidak bergerak di bawahnya. Hasilnya
  dicatat di `.kerjaan2/.state/full-tests.jsonl` (commit main, exit, lama,
  perintah, tiket yang dicakup).
- **Lulus**: hitungan kembali nol.
- **Gagal atau berhenti di batas waktu**: `k2` menyebut tiket-tiket yang
  masuk sejak tes penuh terakhir yang lulus, baris terakhir keluarannya, dan
  perintah `k2 new "<apa yang gagal>" --type bug --related <semua nomor
  itu>`; mandor membuat satu tiket perbaikan itu. Tiket-tiket itu tetap
  terhitung sampai ada tes penuh yang lulus.
- **Penolakan**: `k2 full-test --declined` dicatat di berkas yang sama;
  tawaran muncul lagi hanya setelah tiket berikutnya masuk main (commit
  papan di main tidak dihitung). Tes penuh yang gagal juga tidak ditawarkan
  ulang sebelum tiket berikutnya masuk.
- Teks mandor bertambah satu anak kalimat di baris `IDLE`: setiap tawaran
  yang dicetak disampaikan ke pemilik, lalu dikerjakan seperti katanya.

---
type: feature
priority: medium
lane: standard
blocked_by: [261209094001, 261209101601]
related: [261209101601]
touches: [viewer/web/archive.js, viewer/web/app.js, viewer/web/index.html, viewer/web/style.css, tests/viewer.test.mjs, README.md]
created: 2026-12-09 10:16
---

## Background

Pemilik (9 Desember 2026), dengan tangkapan layar `/Users/mirza/Desktop/Screenshot 2026-12-09 at 10.14.05.png`:
"Saya ingin ada fitur \"archive\" sehingga tidak semua project dimunculkan.
Cara kerja ini sebenarnya sudah pernah diimplementasi di project `kerjaan`
(project sebelum `kerjaan2`). Coba aja kamu cek".

Di tangkapan layar, pemilih proyek di kepala halaman memuat 12 proyek,
termasuk yang sudah tidak dipakai (nukitu-old3, nukitu-old4,
scenario-explorer-old, nukitu-2612031930), sehingga daftarnya harus digulir.

Cara kerja di `kerjaan` (dibaca mandor dari kodenya,
/Users/mirza/Workspace/kerjaan/viewer/web/archive.js, home.js, switcher.js,
dan README): halaman depan punya dua tab, Active dan Archived; tiap proyek
punya tombol Archive / Unarchive; pilihan diingat per browser
(localStorage), tab tersimpan di alamat (`#archived`), tab lain di browser
yang sama ikut berubah; pindah proyek dari kepala halaman hanya menampilkan
proyek aktif. Ini cocok dengan aturan viewer kerjaan2 bahwa server hanya
membaca dan tidak pernah menulis.

## Request

(Ditulis planner dari Background, menunggu persetujuan pemilik.)

Pemilik bisa mengarsipkan proyek yang tidak dipakai lagi dari halaman depan
viewer, seperti di `kerjaan`: halaman depan punya tab Active dan Archived,
tiap proyek punya tombol Archive atau Unarchive, dan pemilih proyek di kepala
halaman papan hanya memuat proyek aktif. Pilihan diingat browser, bukan
ditulis ke proyek atau papan mana pun.

## Done when

- [x] Halaman depan viewer punya tab Active (bawaan) dan Archived; Active memuat proyek yang belum diarsipkan, Archived yang sudah.
- [x] Tiap proyek di tab Active punya tombol Archive, di tab Archived tombol Unarchive; mengekliknya memindahkan proyek ke tab yang lain tanpa membuka papannya.
- [x] Pilihan arsip masih berlaku setelah halaman dimuat ulang dan setelah `k2 view` dijalankan ulang di alamat yang sama; tab lain yang membuka viewer di browser yang sama ikut berubah tanpa dimuat ulang.
- [x] Tab yang terbuka tersimpan di alamat: memuat ulang halaman depan saat tab Archived terbuka tetap membuka tab Archived.
- [x] Tab yang kosong memberi keterangan: Archived "No archived projects yet."; Active "Every project is archived. See the Archived tab." (halaman viewer berbahasa Inggris).
- [x] Pemilih proyek di kepala halaman papan hanya memuat proyek yang belum diarsipkan; lencana "need you" proyek arsip hanya tampil di dalam tab Archived, tidak di tab Active, judul tab, atau pemilih (Q1).
- [x] Papan proyek yang diarsipkan tetap bisa dibuka dari tab Archived dan lewat alamatnya; mengarsipkan tidak mengubah berkas apa pun di proyek.
- [x] Seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Lencana 'need you' proyek arsip. Contoh: nukitu-old3 diarsipkan tapi masih menyimpan satu pertanyaan lama. (a) Lencananya hanya terlihat di tab Archived; tab Active dan pemilih proyek tidak menunjukkannya. Rapi, tapi pertanyaan baru dari proyek arsip bisa terlewat. Ini cara kerjaan. (b) Judul tab Archived menampilkan jumlahnya, misalnya 'Archived · 1 need you'. Tidak ada yang terlewat, tapi sisa pertanyaan di proyek lama membuat tanda itu menyala terus sampai dijawab atau proyeknya di-unarchive. Saran: (a), karena mengarsipkan berarti sengaja berhenti mengikuti proyek itu, dan proyek lama Anda kemungkinan menyimpan sisa pertanyaan yang membuat (b) selalu menyala.
  → a — tanda need you proyek arsip hanya tampil di dalam tab Archived; tab Active dan pemilih proyek tidak menyinggungnya. (owner, 2026-12-09)

## Assumptions
- A1 [business] Proyek yang diarsipkan tidak muncul di pemilih proyek walau papannya sedang terbuka; tombol pemilih tetap menampilkan namanya.
  Why: Begitu cara kerja kerjaan (switcher.js menyaring semua proyek arsip), yang pemilik tunjuk sebagai contoh.
  If wrong: Masukkan proyek yang sedang terbuka ke daftar pemilih walau diarsipkan.
- A2 [business] Arsip diingat per browser dan per alamat viewer: 127.0.0.1:4322, localhost:4322, alamat --lan, atau port lain masing-masing punya daftar arsip sendiri; browser lain atau ponsel tidak ikut.
  Why: Sifat localStorage, sama seperti kerjaan; menyimpannya di server akan melanggar aturan viewer hanya membaca.
  If wrong: Simpan daftar arsip di berkas yang ditulis lewat perintah k2 (butuh keputusan pemilik tentang server viewer).

## Decisions
- Lane standard: fitur baru di halaman viewer dengan penyimpanan di browser; tidak menyentuh uang, izin, atau data yang tak bisa dipulihkan, tapi lebih dari perubahan tampilan kecil.
- Menunggu 261209094001 (sedang dikerjakan: viewer/web/app.js, style.css, tests/viewer.test.mjs) dan 261209101601 (di todo, mengubah bilah atas di viewer/web/app.js, tempat pemilih proyek digambar): berkas yang sama, jadi serial setelah keduanya masuk main.
- Penyimpanan di localStorage browser, tidak ada rute atau tulisan baru di viewer/server.mjs (server hanya GET, blueprint). Kunci 'k2.archived-projects', isinya daftar nama proyek (p.name dari /api/projects, yang juga dipakai alamat /p/<nama>/). Isi rusak, bukan daftar, atau localStorage menolak (jendela privat) berarti tidak ada yang diarsipkan; arsip lalu hanya berlaku untuk halaman itu. Peristiwa 'storage' memperbarui halaman depan dan pemilih di tab lain.
- Logika murni (baca isi tersimpan, bagi proyek menjadi aktif/arsip, baca tab dari alamat, daftar pemilih) di berkas baru viewer/web/archive.js berbentuk IIFE window.K2Archive seperti trail.js/replay.js/tests.js, dimuat index.html sebelum app.js, diuji di tests/viewer.test.mjs lewat vm.runInNewContext seperti tests.js. Contoh rujukan: /Users/mirza/Workspace/kerjaan/viewer/web/archive.js, switcher.js, viewer/tests/archive.test.mjs (hanya dibaca).
- Tab halaman depan di alamat mengikuti gaya app.js (parameter query, seperti ?tab=control di papan): '/?tab=archived'; tab Active tanpa parameter. Ganti tab memakai history.replaceState seperti kerjaan.
- Kartu proyek di halaman depan adalah <a>; tombol Archive/Unarchive di dalamnya harus menghentikan navigasi (preventDefault) agar klik tidak membuka papan. Pemilih proyek tampil bila daftar proyek aktif memuat setidaknya satu proyek selain yang sedang terbuka (sekarang syaratnya projects.length > 1).
- README bagian 'The viewer' (paragraf pemilih proyek) diperbarui: halaman depan punya tab Active/Archived, arsip diingat per browser, pemilih hanya memuat proyek aktif.

## Handoff
Halaman depan viewer kini punya tab Active dan Archived (/?tab=archived, diganti lewat history.replaceState) dan tombol Archive/Unarchive di tiap kartu proyek. Daftar arsip disimpan di localStorage kunci k2.archived-projects lewat viewer/web/archive.js (window.K2Archive: load, save, split, tabOf, urlOf, pickable, picker), dimuat index.html sebelum app.js. Pemilih proyek di bilah atas hanya memuat proyek aktif dan muncul bila ada proyek aktif selain yang terbuka. Peristiwa storage memperbarui tab lain. Yang tidak boleh rusak: server tetap hanya GET; tombol arsip di dalam <a> kartu harus tetap memanggil preventDefault; atribut data-home-tab sengaja berbeda dari data-tab papan.

## Review
- 2026-12-10 standard, round 1, at 592aaca: passed.
  1: Chrome headless (CDP) atas server worktree, papan kasir/lama/toko: tab Active* dan Archived; setelah Archive lama, Active = kasir, toko; Archived = lama.
  2: klik mouse nyata (Input.dispatchMouseEvent) pada tombol Archive di dalam kartu <a>: alamat tetap '/', papan tidak terbuka; Archived menampilkan 'lama 1 need you Unarchive', Unarchive mengembalikannya ke Active.
  3: muat ulang mempertahankan; server dimatikan lalu dijalankan ulang di port 4391 dan Chrome dibuka ulang dengan profil sama: lama tetap di Archived; tab kedua (halaman depan dan papan toko) ikut berubah tanpa dimuat ulang, termasuk pemilih toko yang hilang saat semua lain diarsipkan.
  4: klik tab Archived -> /?tab=archived, Page.reload tetap Archived*; kembali ke Active -> '/'.
  5: semua diarsipkan: 'Every project is archived. See the Archived tab.'; semua di-unarchive: 'No archived projects yet.'
  6: dengan lama (1 need you) diarsipkan: pemilih di papan toko dan papan lama hanya kasir, toko; judul tab browser halaman depan 'k2', tab 'Archived' tanpa angka; lencana hanya di kartu Archived (Q1 opsi a).
  7: klik kartu lama di tab Archived membuka /p/lama/, alamat /p/lama/ langsung juga terbuka; shasum semua berkas .kerjaan2 ketiga proyek sebelum/sesudah seluruh percobaan identik (8 berkas).
  8: k2 submit mencatat suite penuh lulus pada isi yang sama (22e40f6b3d); tidak dijalankan ulang sesuai brief.
  note: sebagian uji baru mencocokkan teks sumber app.js dengan regex (rapuh, bukan bukti perilaku); perilaku dibuktikan di browser. Tombol di dalam <a> secara HTML bukan nesting yang sah, tetapi berfungsi di Chrome. Tidak ada skrip cek lain di repo selain node --test.

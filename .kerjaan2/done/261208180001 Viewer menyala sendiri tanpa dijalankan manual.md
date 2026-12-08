---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: [core/cmd-hook.mjs, viewer/server.mjs, README.md, skills/kerjaan2/SKILL.md, tests/k2.test.mjs, tests/viewer.test.mjs]
created: 2026-12-08 18:00
---

## Background

Pemilik (2026-12-08): "board itu harus saya jalankan secara manual disatu terminal. Sejauh ini sih tidak ada masalah, cuman ya kurang praktis saja."

Catatan pialang (usulan, belum diputuskan): satu server `k2 view` sudah melayani semua papan di folder induk repo, jadi cukup satu yang menyala per mesin. Kemungkinan: hook awal sesi memastikan viewer sudah menyala (bila belum, menyalakannya di latar belakang) dan memberi tahu alamatnya; yang perlu dijaga: tidak menyalakan dua kali, port yang sudah dipakai, dan proses yang tertinggal. Viewer hanya membaca dan hanya menjawab di 127.0.0.1.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Viewer menyala sendiri saat sesi dibuka di repo yang punya papan kerjaan2, sehingga pemilik tidak perlu menjalankan `k2 view` di terminal; sesi diberi tahu alamatnya.

## Done when

- [x] Membuka sesi Claude Code di repo yang punya papan, saat belum ada viewer yang menyala, menyalakan viewer di latar belakang, dan catatan pembuka sesi menyebut alamatnya.
- [x] Sesi berikutnya (papan yang sama atau papan lain) tidak menyalakan viewer kedua; catatannya menyebut alamat viewer yang sudah menyala, atau mengatakan bila viewer itu tidak melayani papan sesi ini.
- [x] Bila port viewer dipakai program lain, pembukaan sesi tidak gagal dan tidak tertahan; catatannya mengatakan viewer tidak bisa dinyalakan dan bagaimana menyalakannya dengan tangan.
- [x] Viewer yang menyala sendiri sama dengan `k2 view` yang dijalankan dengan tangan: hanya membaca, hanya menjawab di 127.0.0.1, melayani papan yang sama.
- [x] Viewer itu tetap hidup sampai komputer dimatikan atau ia dihentikan dengan tangan (Q1), dan tidak pernah ada dua viewer yang menyala bersamaan karena penyalaan otomatis.
- [x] Tidak ada setelan untuk mematikan penyalaan otomatis (Q2); README menyebut cara menghentikan viewer dengan tangan, yang bisa diminta pemilik kepada agen.
- [x] README dan skill pialang menyesuaikan (kalimat yang menyuruh menjalankan `k2 view` di latar diganti). Seluruh tes lulus.

## Out of scope

Tampilan viewer itu sendiri (sesi tampilan Board, 261208180002); akses dari perangkat lain (`--lan`).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Viewer (server kecil, hanya membaca, hanya di 127.0.0.1) dinyalakan otomatis oleh sesi pertama di repo berpapan. Kapan ia berhenti? A: tetap hidup sampai komputer dimatikan atau Anda menghentikannya; alamat yang sama selalu ada, satu proses kecil diam di latar. B: berhenti saat sesi terakhir yang memakainya ditutup; tak ada proses tertinggal, tetapi perlu menghitung sesi hidup dan halaman yang sedang Anda tonton bisa mati. Rekomendasi A: viewer hemat dan hanya membaca, dan sekarang pun Anda menjalankannya terus di satu terminal.
  → A — tetap hidup sampai komputer dimatikan atau pemilik menghentikannya. (owner, 2026-12-08)
- Q2 [answered] Perlukah cara mematikan penyalaan otomatis viewer? A: tidak; bila tak diinginkan, hentikan prosesnya (sesi berikutnya menyalakannya lagi); paling sederhana. B: satu setelan per papan di settings.yml, bawaan menyala; bisa dimatikan per proyek, satu setelan lagi untuk dijelaskan. C: satu variabel lingkungan di mesin; berlaku untuk semua papan, kurang terlihat. Rekomendasi A: prinsip Anda setelan se-ringan mungkin, belum ada kebutuhan nyata, dan bisa ditambah kelak.
  → A — tanpa saklar; 'saya bisa meminta agent untuk mematikannya (manual).' (owner, 2026-12-08)

## Assumptions
- A1 [unseen] Viewer yang menyala sendiri memakai port dan akar folder bawaan k2 view (folder induk repo pertama yang membukanya), sama seperti k2 view tanpa opsi.
  Why: Itu perilaku k2 view sekarang, dan tiket meminta viewer yang sama, bukan cara baru memilih papan.
  If wrong: Tambah cara memilih akar lain (mis. folder rumah dengan kedalaman lebih), tanpa mengubah pengait.
- A2 [unseen] Alamat viewer disampaikan lewat catatan pembuka sesi untuk agen (additionalContext), bukan pesan yang tampil langsung ke pemilik; pialang menyebutkannya saat papan dibahas.
  Why: Done when menyebut 'catatan pembuka sesi', dan pesan tampil setiap sesi akan menjadi gangguan.
  If wrong: Tambahkan systemMessage pada keluaran hook session-start saat viewer baru dinyalakan.

## Decisions
- Lane standard: proses latar baru yang dinyalakan pengait, perlu reviewer.
- Paralel: boleh berjalan di samping rantai teks aturan dan 261113211002. Kodenya di pengait awal sesi dan server viewer, yang tidak disentuh tiket lain di antrean; di skill pialang ia hanya mengganti satu kalimat (menjalankan k2 view), tidak menambah.
- Viewer dikenali lewat alamat baru /api/viewer, bukan /api/projects: /api/projects menghitung kartu setiap papan dan di folder besar (tmpdir ~900 isi) melewati batas waktu, sehingga viewer sendiri disangka program lain. 'Started' hanya dikatakan bila pid yang menjawab adalah anak yang dinyalakan hook itu.
- K2_VIEWER_PORT hanya celah uji (tak didokumentasikan), bukan setelan: tanpa itu setiap tes hook akan menyalakan viewer di port 4322 mesin pemilik.

## Handoff
Hook awal sesi (core/cmd-hook.mjs) kini async dan memanggil ensureViewer (core/autoview.mjs): menanyai 127.0.0.1:4322/api/viewer (alamat ringan baru di viewer/server.mjs: pid, root, daftar papan); bila kosong, menyalakan 'k2 view' terlepas dan menunggu sampai menjawab (maks ~7 detik). Port adalah kuncinya: dua sesi serentak, yang kalah langsung berhenti. Catatan viewer ditambahkan ke additionalContext, juga saat papan sepi. Tes memakai K2_VIEWER_PORT (diset di cleanEnv ke port yang dipegang proses lain) supaya tes tidak pernah menyalakan viewer di port asli; jangan hapus itu. Pesan dibedakan: started / already running / bukan papan ini / port dipakai program lain.

## Review
- 2026-12-09 standard, round 1, at d284ee2: passed.
  1: tes 'a session on a board starts the viewer once' dijalankan dengan nama di salinan (ok): hook pada port bebas mencetak 'viewer started in the background at http://127.0.0.1:<port>/', lsof satu pendengar yang hidup setelah hook selesai, < 6 dtk; spawn detached+unref di core/autoview.mjs.
  2: tes yang sama (ok): sesi kedua dan papan tetangga dapat 'already running' beralamat, papan di folder lain dapat 'shows the boards under ..., not this one' plus cara manual; pid pendengar tetap sama.
  3: tes 'a port another program holds' (ok): port dipegang server non-viewer, hook selesai < 4 dtk tanpa gagal, catatan 'used by another program' + 'k2 view --port <another port>'. Port yang menggantung dibaca saja: probe timeout 2 dtk -> other, total maks ~7,3 dtk di bawah batas hook 10 dtk.
  4: tes pertama (ok): lsof hanya 127.0.0.1:<port>, /api/viewer root = folder induk repo, depth 1, papan termasuk, POST dijawab 405; yang dijalankan adalah run.mjs view yang sama.
  5: tes 'sessions opened at the same moment' (ok): tiga hook serentak, tepat satu 'started', satu pendengar; k2 tidak pernah menghentikan proses (dibaca).
  6: tidak ada setelan baru (K2_VIEWER_PORT hanya celah uji, tak didokumentasikan, tercatat di Decisions); README memuat perintah henti; perintah lsof -ti tcp:<port> -sTCP:LISTEN dicoba pada server lokal dan mengembalikan pid yang benar.
  7: README dan SKILL.md diganti (diff dibaca); seluruh tes lulus menurut brief pada konten 570a0d14d1, tidak diulang. Tidak ada skrip/CI lain di repo selain perintah tes. Saya tidak bisa menjalankan 'k2 hook' sendiri (ditolak untuk peran reviewer), jadi bukti 1-5 adalah tes bernama tersebut.
  note: setelah /plugin update, viewer lama tetap berjalan dari folder cache lama (bisa terhapus); README sudah meminta menghentikannya sekali, tidak memblokir.

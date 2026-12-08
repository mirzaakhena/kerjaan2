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

- [ ] Membuka sesi Claude Code di repo yang punya papan, saat belum ada viewer yang menyala, menyalakan viewer di latar belakang, dan catatan pembuka sesi menyebut alamatnya.
- [ ] Sesi berikutnya (papan yang sama atau papan lain) tidak menyalakan viewer kedua; catatannya menyebut alamat viewer yang sudah menyala, atau mengatakan bila viewer itu tidak melayani papan sesi ini.
- [ ] Bila port viewer dipakai program lain, pembukaan sesi tidak gagal dan tidak tertahan; catatannya mengatakan viewer tidak bisa dinyalakan dan bagaimana menyalakannya dengan tangan.
- [ ] Viewer yang menyala sendiri sama dengan `k2 view` yang dijalankan dengan tangan: hanya membaca, hanya menjawab di 127.0.0.1, melayani papan yang sama.
- [ ] Viewer itu tetap hidup sampai komputer dimatikan atau ia dihentikan dengan tangan (Q1), dan tidak pernah ada dua viewer yang menyala bersamaan karena penyalaan otomatis.
- [ ] Tidak ada setelan untuk mematikan penyalaan otomatis (Q2); README menyebut cara menghentikan viewer dengan tangan, yang bisa diminta pemilik kepada agen.
- [ ] README dan skill pialang menyesuaikan (kalimat yang menyuruh menjalankan `k2 view` di latar diganti). Seluruh tes lulus.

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

## Decisions
- Lane standard: proses latar baru yang dinyalakan pengait, perlu reviewer.
- Paralel: boleh berjalan di samping rantai teks aturan dan 261113211002. Kodenya di pengait awal sesi dan server viewer, yang tidak disentuh tiket lain di antrean; di skill pialang ia hanya mengganti satu kalimat (menjalankan k2 view), tidak menambah.

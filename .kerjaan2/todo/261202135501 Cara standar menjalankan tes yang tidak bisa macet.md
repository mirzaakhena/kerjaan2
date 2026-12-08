---
type: bug
priority: high
lane: standard
labels: []
blocked_by: [261208180501]
related: [261202104501, 261113211001]
touches: [core/cmd-work.mjs, core/board.mjs, core/cmd-hook.mjs, bin/k2-guard, core/cmd-board.mjs, roles/worker.md, roles/reviewer.md, docs/blueprint.md, README.md, tests/k2.test.mjs]
created: 2026-12-02 13:55
---

## Background

Pemilik (2026-12-02, sesi di proyek skeleto) sering melihat panel tugas latar belakang yang keluarannya sudah tampil lengkap tetapi statusnya tetap "running" lama sekali, seakan menunggu sesuatu. Contoh yang ditelusuri: seorang pekerja menjalankan satu perintah gabungan yang berakhir dengan `git diff skills | head; cat > /tmp/x 2>/dev/null; k2 ...`. Perintah `cat > /tmp/x` tidak diberi berkas untuk dibaca, jadi ia membaca dari papan ketik; di lingkungan pekerja tidak ada masukan yang akan datang, sehingga `cat` menunggu selamanya, perintah sesudahnya tidak pernah jalan, dan panel tetap "running" selama enam menit lebih sampai dihentikan dengan tangan. Pekerjaannya sendiri sudah selesai dan sudah diserahkan; yang tertinggal hanya sisa proses yang menggantung. Tidak ada aturan di peran pekerja maupun batas waktu yang mencegah atau memutus hal seperti ini.

Kasus kedua dilaporkan pialang proyek nukitu (2026-12-07, atas permintaan pemilik, plugin 0.21.0): pekerja dan reviewer menjalankan tes di latar belakang, lalu menunggu hasilnya dengan putaran cek-dan-tidur seperti `until grep -q "^# fail" <berkas keluaran>; do sleep 5; done` atau `until [ -s <berkas> ]; do sleep 5; done`. Berkas itu tidak pernah terisi: penulisnya sudah mati, atau `k2 test` hanya sempat mencetak "waiting for the test lock" lalu berakhir tanpa baris hasil. Empat putaran seperti itu hidup 1,5 sampai 3 jam. Selama putaran itu hidup, Claude Code menganggap agen masih punya pekerjaan latar: agen berkali-kali "berhenti menunggu pekerjaan latarnya sendiri", laporan akhirnya ditolak karena dikirim dua kali, `k2 next` terus mencetak "ended without handing over", dan pialang tidak bisa membedakan agen sibuk dari agen macet. Satu pekerja tertahan 3,5 jam tanpa menyerahkan tiket, lalu langsung menyerahkannya begitu keempat putaran itu dimatikan. Peran pekerja sebenarnya sudah melarang putaran cek-dan-tidur, tetapi larangan itu tidak dipatuhi dan tidak ada yang menjaganya.

Pemilik (2026-12-08), saat mengaudit kemampuan "pekerjaan dibagi ke banyak subagent": "perlu ada satu cara standard yang aman bagi worker untuk membuat tes background yang berjalan dan anti macet. Harus didefinisikan dulu bagaimana kriteria dari kode tes yang menyebabkan macet kemudian apa solusinya." Laporan audit (`docs/audit-kemampuan.md`, kejadian 1 dan 2) mencatat pola yang sama di banyak papan.

Catatan pialang (urutan, 2026-12-08): tiket ini mengubah teks aturan agen (skill atau peran). Anggaran kata tinggal 6 (6.244 dari 6.250), dan lima belas tiket backlog juga mengubahnya: 261202105201, 261202135501, 261208074402, 261208091101, 261208093001, 261208102901, 261208104302, 261208132801, 261208134601, 261208135601, 261208140601, 261208151202, 261208153501, 261208155401, 261208162001. Jangan jalankan bersamaan dengan tiket kelompok ini. Tiket 261208180501 (batas kata per pembaca) dikerjakan lebih dulu untuk memberi ruang; sesudah itu sisa anggaran dihitung ulang per pembaca.

Pemilik (2026-12-08): "Soal proses menunggu yang menggantung, ini memang harus jadi prioritas. ... aturan menulis test ... yang sesuai standard (untuk mencegah stuck) bisa saja dilanggar oleh agent. Saya terpikirkan mungkin bahkan perlu independent reviewer khusus untuk menilai apakah script yang dibuat oleh agent sesuai standard atau tidak sebelum script itu dijalankan. Semua ini demi mencegah stuck karena harganya yang dibayar sangat mahal disini adalah WAKTU." Usulan pialang yang disetujui pemilik: bukan reviewer agen per skrip (lambat, ribuan perintah, bisa keliru), tetapi penjaga mesin berlapis tiga: (1) hook yang sudah memeriksa setiap perintah agen menolak pola yang pasti menggantung (loop tunggu tanpa batas waktu, `cat` tanpa berkas), nol token; (2) batas waktu wajib di setiap jalan tes, karena tidak ada pemeriksa yang bisa mengenali semua cara proses menggantung, dan kunci dilepas bila tes dihentikan; (3) deteksi macet lebih cepat: `stuck_after_minutes` (sekarang 60) bisa lebih pendek per proyek. Prioritas tinggi.

## Request

Satu cara standar dan aman bagi agen untuk menjalankan tes dan perintah panjang lain, yang tidak bisa macet. Pekerjaan dimulai dengan mendefinisikan kriteria: pola kode tes atau perintah apa saja yang membuatnya tidak pernah berakhir, dengan contoh nyata, dan solusi untuk setiap pola. Cara standar itu lalu dibangun di atas kriteria tersebut, sehingga agen tidak perlu merangkai penantiannya sendiri.

## Done when

- [ ] Kriteria macet tertulis di dokumen yang dibaca sesi berikutnya: daftar pola yang membuat tes atau perintah tidak pernah berakhir, masing-masing dengan contoh nyata dari papan-papan pemilik dan solusinya. Minimal mencakup: membaca papan ketik tanpa sumber (`cat` tanpa berkas), putaran cek-dan-tidur yang menunggu berkas, menunggu giliran tes tanpa batas, proses atau server yang tidak ditutup sehingga tes tidak pernah selesai (termasuk tes yang sudah lulus semua tetapi prosesnya tidak berakhir), dan perintah sisa yang menggantung setelah pekerjaan selesai diserahkan. Pemilik (2026-12-08) pernah melihat kasus "tidak ada masalah sama sekali, tes tidak mengeluarkan keluaran karena skripnya menggantung, tetapi semua pekerjaan worker sudah selesai" tanpa yakin yang mana dari dua yang terakhir: jejak sesi di papan-papan pemilik ditelusuri untuk menemukan kasus nyatanya.
- [ ] Ada satu cara standar menjalankan tes bagi agen. Cara itu selalu berakhir dengan lulus, gagal, atau gagal karena batas waktu yang disebut jelas, dan hasilnya tetap bisa ditanyakan bila agen sempat berhenti sebentar. Setiap jalan tes punya batas waktu dari setelan `test_timeout_minutes`, bawaan 15 menit (Q1). Tes yang mencapainya dihentikan paksa beserta semua proses turunannya, dan kunci tes langsung berpindah ke tes berikutnya yang antre; yang antre terus menunggu, tanpa coba ulang otomatis. Menunggu giliran dibatasi dua kali batas jalan tes hanya sebagai jaring pengaman (Q2).
- [ ] Setiap kejadian batas waktu dicatat di tiket dan muncul di kotak masuk pemilik (`k2 inbox`); worker menyelidikinya sendiri. Bila tes tiket yang sama kena batas waktu kedua kalinya, tiket dihentikan dan menunggu pemilik (Q2).
- [ ] Peran pekerja dan reviewer menunjuk ke cara standar itu dan melarang pola macet, tetap dalam anggaran kata; aturan yang diganti atau dipangkas disebut di tiket.
- [ ] Pengait perintah menolak pola yang pasti macet (Q3), dengan alasan dan petunjuk ke cara standar; pola yang tidak bisa dikenali dengan murah disebut di tiket beserta alasannya.
- [ ] Bawaan `stuck_after_minutes` turun dari 60 ke 30 menit (Q4), di kode dan di setelan yang ditulis `k2 init`; README menyebut cara mengubahnya per proyek.
- [ ] Ada tes otomatis untuk setiap pola di kriteria, dan seluruh tes lulus.
- [ ] (owner) Dalam sesi baru, worker yang menunggu tesnya tidak menggantung dan tidak memicu pesan "bangunkan" yang palsu.

## Out of scope

Mengubah cara kerja Claude Code atau alat latar belakangnya; menghentikan proses yang sudah menggantung di sesi lain; membuat papan tahu bahwa agen masih menunggu tesnya sendiri (tiket 261113211001, yang memakai cara standar ini).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Batas waktu satu jalan tes? Durasi tercatat (detik): kerjaan2 median 274, maks 495; nukitu median 84, maks 417; skeleto maks 72; pencatat-keuangan p95 1.410, maks 7.064 (kemungkinan macet). Usul: setelan test_timeout_minutes; bila lewat, seluruh proses tes dihentikan, kunci dilepas, hasil 'gagal: batas waktu N menit'. (a) Bawaan 15 menit: hampir dua kali jalan sehat terlama; proyek lambat menaikkan setelan. (b) 30 menit: lebih longgar, tes macet membuang sampai 30 menit. (c) Tanpa bawaan, wajib diisi tiap proyek. Rekomendasi (a): waktu paling mahal, dan 15 menit masih jauh di atas tes sehat.
  → a — bawaan 15 menit; proyek yang tesnya lambat menaikkan setelannya sendiri. (owner, 2026-12-08)
- Q2 [answered] Menunggu giliran tes (kunci tes bersama antar-worktree) sekarang boleh sampai 3 jam, dan di nukitu agen menunggu berjam-jam. (a) Dibatasi dua kali batas jalan tes (30 menit bila batasnya 15), lalu berakhir 'gagal: tidak dapat giliran' dan agen melapor atau mencoba sekali lagi; (b) tetap 3 jam; (c) angka tetap lain. Rekomendasi (a): dua jalan di depan masih muat; lebih lama dari itu berarti ada yang macet.
  → Bukan coba ulang. Tes yang mencapai batas waktu dihentikan paksa dan kuncinya diserahkan ke tes berikutnya yang antre; yang antre terus menunggu (batas tunggu hanya jaring pengaman, usulan planner dua kali batas jalan tes). Kejadian batas waktu dicatat di tiket dan kotak masuk pemilik, lalu worker menyelidikinya sendiri; bila tes tiket yang sama kena batas waktu kedua kalinya, tiket dihentikan dan menunggu pemilik (pilihan b). (owner, 2026-12-08)
- Q3 [answered] Pengait yang memeriksa setiap perintah agen kerjaan2 menemukan pola yang pasti menggantung, mis. 'cat > /tmp/x' tanpa masukan atau 'until [ -s out ]; do sleep 5; done' tanpa batas waktu. (a) Menolak perintah itu dengan alasan dan menunjuk cara standar; salah tangkap hanya membuat agen menulis ulang satu perintah. (b) Hanya memperingatkan lalu tetap menjalankan: tak pernah salah tolak, tetapi agen yang mengabaikan aturan teks bisa mengabaikan peringatan juga. Rekomendasi (a): kejadian nukitu menunjukkan aturan teks diabaikan, dan salah tolak hanya memakan detik.
  → a — ditolak, dengan alasan dan petunjuk ke cara standar. (owner, 2026-12-08)
- Q4 [answered] k2 next menyebut agen STUCK bila ia memegang satu langkah lebih dari stuck_after_minutes (bawaan 60, sudah bisa diubah per proyek di settings.yml). (a) Bawaan tetap 60, dan cara mengubahnya dijelaskan di README; setelah ada batas waktu tes, tes tidak bisa menggantung lebih lama dari batasnya. (b) Bawaan 30: macet ketahuan lebih cepat, tetapi worker tiket besar yang masih bekerja lebih sering disebut STUCK dan mandor mengganggunya (mirip RESUME palsu di kejadian 2 audit). Rekomendasi (a).
  → b — bawaan diturunkan ke 30 menit. (owner, 2026-12-08)

## Assumptions
- A1 [unseen] Kriteria macet ditulis sebagai bagian baru docs/blueprint.md; peran worker dan reviewer memuat versi singkatnya dan menunjuk cara standar
  Why: CLAUDE.md menyebut blueprint sebagai tempat setiap keputusan dan bacaan wajib sesi berikutnya
  If wrong: Pindahkan bagian itu ke dokumen sendiri di docs/ dan tautkan dari CLAUDE.md
- A2 [unseen] Batas waktu berlaku untuk setiap jalan tes yang dimulai k2: submit, k2 test (termasuk '-- <perintah>' dan --dir), dan jalan tes saat land
  Why: Pendekatan yang disetujui pemilik: batas waktu wajib di setiap jalan tes
  If wrong: Kecualikan jalan yang dimaksud dengan satu syarat di kode jalan tes
- A3 [unseen] Pengait penolak pola macet hanya memeriksa perintah agen kerjaan2 (worker, reviewer, planner), seperti penjaga peran yang ada; perintah mandor di sesi utama tidak disentuh
  Why: Kejadian macet terjadi di agen; penjaga yang ada sudah membatasi diri begitu dan bin/k2-guard tidak menyalakan node untuk sesi utama
  If wrong: Perluas pemeriksaan ke sesi utama di bin/k2-guard

## Decisions
- Lane standard: kode jalan tes, kunci, dan hook yang bisa dipulihkan; tidak ada data yang hilang
- Menunggu 261208180501: mengubah roles/worker.md dan roles/reviewer.md, dan butuh ruang kata per pembaca yang baru ada setelah tiket itu masuk main

---
type: bug
priority: high
lane: standard
labels: []
blocked_by: [261208180501]
related: [261202104501, 261113211001]
touches: []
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

- [ ] Kriteria macet tertulis di dokumen yang dibaca sesi berikutnya: daftar pola yang membuat tes atau perintah tidak pernah berakhir, masing-masing dengan contoh nyata dari papan-papan pemilik dan solusinya. Minimal mencakup: membaca papan ketik tanpa sumber (`cat` tanpa berkas), putaran cek-dan-tidur yang menunggu berkas, menunggu giliran tes tanpa batas, dan proses atau server yang tidak ditutup sehingga tes tidak pernah selesai.
- [ ] Ada satu cara standar menjalankan tes bagi agen. Cara itu selalu berakhir dengan lulus, gagal, atau gagal karena batas waktu yang disebut jelas, dan hasilnya tetap bisa ditanyakan bila agen sempat berhenti sebentar.
- [ ] Peran pekerja dan reviewer menunjuk ke cara standar itu dan melarang pola macet, tetap dalam anggaran kata; aturan yang diganti atau dipangkas disebut di tiket.
- [ ] Ada pemeriksaan murah (mis. pengait) yang menolak atau menandai pola yang pasti macet, atau alasannya tertulis di tiket bila tidak mungkin dengan murah.
- [ ] Ada tes otomatis untuk setiap pola di kriteria, dan seluruh tes lulus.
- [ ] (owner) Dalam sesi baru, worker yang menunggu tesnya tidak menggantung dan tidak memicu pesan "bangunkan" yang palsu.

## Out of scope

Mengubah cara kerja Claude Code atau alat latar belakangnya; menghentikan proses yang sudah menggantung di sesi lain; membuat papan tahu bahwa agen masih menunggu tesnya sendiri (tiket 261113211001, yang memakai cara standar ini).

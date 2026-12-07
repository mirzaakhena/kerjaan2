---
type: bug
priority: medium
lane: standard
labels: []
blocked_by: []
related: [261202104501, 261113211001]
touches: []
created: 2026-12-02 13:55
---

## Background

Pemilik (2026-12-02, sesi di proyek skeleto) sering melihat panel tugas latar belakang yang keluarannya sudah tampil lengkap tetapi statusnya tetap "running" lama sekali, seakan menunggu sesuatu. Contoh yang ditelusuri: seorang pekerja menjalankan satu perintah gabungan yang berakhir dengan `git diff skills | head; cat > /tmp/x 2>/dev/null; k2 ...`. Perintah `cat > /tmp/x` tidak diberi berkas untuk dibaca, jadi ia membaca dari papan ketik; di lingkungan pekerja tidak ada masukan yang akan datang, sehingga `cat` menunggu selamanya, perintah sesudahnya tidak pernah jalan, dan panel tetap "running" selama enam menit lebih sampai dihentikan dengan tangan. Pekerjaannya sendiri sudah selesai dan sudah diserahkan; yang tertinggal hanya sisa proses yang menggantung. Tidak ada aturan di peran pekerja maupun batas waktu yang mencegah atau memutus hal seperti ini.

Kasus kedua dilaporkan pialang proyek nukitu (2026-12-07, atas permintaan pemilik, plugin 0.21.0): pekerja dan reviewer menjalankan tes di latar belakang, lalu menunggu hasilnya dengan putaran cek-dan-tidur seperti `until grep -q "^# fail" <berkas keluaran>; do sleep 5; done` atau `until [ -s <berkas> ]; do sleep 5; done`. Berkas itu tidak pernah terisi: penulisnya sudah mati, atau `k2 test` hanya sempat mencetak "waiting for the test lock" lalu berakhir tanpa baris hasil. Empat putaran seperti itu hidup 1,5 sampai 3 jam. Selama putaran itu hidup, Claude Code menganggap agen masih punya pekerjaan latar: agen berkali-kali "berhenti menunggu pekerjaan latarnya sendiri", laporan akhirnya ditolak karena dikirim dua kali, `k2 next` terus mencetak "ended without handing over", dan pialang tidak bisa membedakan agen sibuk dari agen macet. Satu pekerja tertahan 3,5 jam tanpa menyerahkan tiket, lalu langsung menyerahkannya begitu keempat putaran itu dimatikan. Peran pekerja sebenarnya sudah melarang putaran cek-dan-tidur, tetapi larangan itu tidak dipatuhi dan tidak ada yang menjaganya.

## Request

Tetapkan di peran pekerja (dan peran lain yang menjalankan perintah) dan di skill bahwa perintah tidak boleh membaca masukan dari papan ketik tanpa sumber (misalnya `cat` tanpa berkas, atau perintah yang menunggu pertanyaan), dan bahwa perintah yang berpotensi menggantung dijalankan dengan batas waktu. Bila bisa dijaga secara murah, buat `k2` atau pengait memutus perintah yang jelas menunggu masukan, atau menandai tugas latar belakang yang keluarannya selesai tetapi prosesnya tidak berakhir. Agen juga tidak boleh menunggu hasil tes dengan putaran cek-dan-tidur tanpa batas: menjalankan tes harus memberi hasil atau kegagalan yang jelas dalam waktu terbatas, tanpa agen merangkai penantiannya sendiri.

## Done when

- [ ] Peran pekerja, perencana, dan reviewer (dan skill) menyatakan dalam bahasa Inggris bahwa perintah shell tidak boleh membaca dari papan ketik tanpa sumber (`cat` tanpa berkas, `read`, atau perintah interaktif), dengan contoh buruk dari kasus di atas dan bentuk perbaikannya (beri berkas, atau `< /dev/null`).
- [ ] Peran itu menyatakan bahwa perintah yang bisa menunggu lama (menjalankan tes, memanggil jaringan, mengunduh) diberi batas waktu, dan perintah gabungan dipecah supaya satu perintah tersasar tidak menahan sisanya.
- [ ] Ada pemeriksaan murah yang bisa dibuktikan (mis. pengait atau uji pada perintah shell pekerja) yang menolak atau menandai pola yang pasti menggantung seperti `cat` tanpa berkas dan tanpa pipa; bila pemeriksaan semacam itu tidak mungkin dengan murah, alasannya tertulis di tiket.
- [ ] Menjalankan tes lewat `k2` selalu berakhir dengan hasil lulus atau gagal yang jelas, atau dengan kegagalan karena batas waktu; tidak ada keadaan di mana perintah itu berakhir tanpa hasil sementara agen tetap menunggunya.
- [ ] Peran pekerja dan reviewer tidak membuka jalan bagi putaran cek-dan-tidur tanpa batas waktu, dan agen menghentikan proses latar miliknya sendiri sebelum melapor; ada pemeriksaan murah (mis. pengait) yang menolak atau menandai putaran tunggu tanpa batas waktu seperti contoh dari nukitu, atau alasannya tertulis di tiket bila tidak mungkin dengan murah.
- [ ] Tidak ada bagian skill atau peran yang bertentangan dengan tiket 261202104501; seluruh tes lulus.
- [ ] (owner) Dalam sesi baru, pekerja yang menulis perintah seperti `cat` tanpa berkas tidak membuat panel tugas menggantung.

## Out of scope

Mengubah cara kerja Claude Code atau alat latar belakangnya; menghentikan proses yang sudah menggantung di sesi lain.

---
type: feature
priority: medium
lane: standard
blocked_by: []
related: [261210101301, 261210125601]
touches: []
created: 2026-12-10 15:41
---

## Background

Lahir dari pemecahan tiket 261210101301 oleh planner (10 Desember 2026),
sebagai lanjutan yang ditunda sesuai arah pemilik di 261210125601 (jalur
utama dulu, kasus lebih dalam belakangan).

Usulan dari sesi Nukitu (`/Users/mirza/Workspace/nukitu-lab/_lab/usulan-kerjaan2.md`,
bagian 1) punya hasil survei keempat, PERTANYAAN: keputusan bisnis tentang
aliran atau angka uang pengguna, menghapus atau mengosongkan data, mengubah
yang dilihat pengguna, atau memilih antara dua perilaku yang sama-sama lulus
tes. Untuk itu usulannya: pertanyaan ke pemilik dengan pilihan dan
rekomendasi, dan worker tidak membangun versi tebakannya; aturan "bangun
pilihan yang kamu rekomendasikan" dibatasi pada keputusan yang murah
dibatalkan. Sekarang (keputusan pemilik 12 November 2026, cetak biru bagian
5) worker mengajukan pertanyaan memblokir lalu tetap membangun pilihan yang ia
sarankan; tiket ditahan sebelum merge sampai pemilik menjawab.

Tiket 261210101301 hanya mengerjakan survei dengan penghentian untuk URUTAN
dan BERTENTANGAN; bagian ini ditunda ke sini.

Berhasil kalau: untuk keputusan bisnis yang tidak bisa dibatalkan, worker
berhenti sebelum membangun dan tiket menunggu jawaban pemilik, tanpa
menahan tiket lain di antrean.

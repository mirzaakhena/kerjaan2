---
type: task
priority: medium
lane: standard
blocked_by: [261209043701]
related: [261209043701]
touches: [roles/planner.md, roles/worker.md, roles/reviewer.md, skills/kerjaan2/SKILL.md, tests/k2.test.mjs]
created: 2026-12-09 04:40
---

## Background

Pemilik meminta (9 Desember 2026): "Apakah bisa sekalian kamu cek
/Users/mirza/Workspace/kerjaan2/roles juga?", lalu meminta tiket terpisah
dari 261209043701 (yang khusus untuk petunjuk mandor).

Usulan mandor, dari pemeriksaan hari itu:

- **Brief planner sudah penuh**: tepat 1.500 dari 1.500 kata. Satu aturan baru
  untuk planner akan membuat tes anggaran gagal. Contoh yang bisa dibuang:
  planner diberi tahu bahwa pemeriksaan tangan yang tidak dijawab seminggu
  setelah tiket masuk main ditutup sebagai "tidak diperiksa". Itu terjadi
  jauh setelah planner selesai bekerja. Bagian tentang ketergantungan antar
  tiket adalah bagian terpanjang, dan sejak serial menjadi bawaan isinya
  sebagian tumpang tindih. Brief worker terbesar (strict, kembali setelah
  cabangnya berubah) masih punya ruang 85 kata.
- **Urutan aturan bertanya di worker terbalik**: worker membaca tiga cara
  menangani keraguan (asumsi, pertanyaan yang menahan merge, pertanyaan
  biasa). Baru setelah itu ia diberi tahu bahwa pertanyaan hanya untuk
  keputusan bisnis yang terbuka.
- **Aturan yang sama ditulis di beberapa tempat dan mulai berbeda**:
  - Worker diberi tahu untuk tidak menjalankan tes dua kali bila tes pindah
    ke latar belakang. Reviewer tidak diberi tahu.
  - Batas antara keputusan bisnis dan kewajiban teknis ditulis dengan contoh
    yang sama ("apakah tawaran yang ditarik mengembalikan biaya mitra?") di
    petunjuk worker, planner, dan mandor, dengan kata-kata yang sedikit
    berlainan.

  Menyatukannya tidak menghemat kata, karena setiap agen tetap membaca
  salinannya sendiri. Manfaatnya: aturannya tidak bisa berbeda diam-diam.
- **Reviewer strict tidak diberi dua aturan yang dimiliki reviewer
  standard**. Pertama, tes yang sudah lulus saat diserahkan tidak dijalankan
  ulang. Kedua, setiap butir yang hanya dinilai dengan membaca harus disebut
  di verdict. Belum diketahui apakah ini disengaja; perlu ditanyakan kepada
  pemilik sebelum diubah.

## Request

(Ditulis planner dari Background, untuk disetujui pemilik.)

Brief planner diberi ruang dengan membuang yang tidak ia perlukan dan
memadatkan bagian ketergantungan tanpa kehilangan aturannya. Urutan aturan
bertanya di worker dibalik supaya batasnya dibaca lebih dulu. Aturan yang
ditulis di beberapa tempat dibuat sama kata per kata dan dijaga supaya tidak
bisa berbeda diam-diam. Reviewer strict diperlakukan sesuai jawaban pemilik
atas Q1.

## Done when

- [ ] Brief planner menyisakan sedikitnya 100 kata dari batas 1.500.
- [ ] Brief planner tidak lagi memuat apa yang terjadi pada pemeriksaan tangan seminggu setelah tiket masuk main; setiap aturan ketergantungan antar tiket (menunggu hasil tiket lain, pekerjaan dasar yang berjalan sendiri, berjalan berdampingan dengan alasan, serial sebagai bawaan) tetap ada.
- [ ] Worker membaca bahwa pertanyaan hanya untuk keputusan bisnis yang terbuka sebelum membaca cara-cara menangani keraguan.
- [ ] Reviewer diberi tahu, seperti worker, untuk tidak menjalankan tes dua kali bila tes pindah ke latar belakang.
- [ ] Batas antara keputusan bisnis dan kewajiban teknis, dengan contohnya, ditulis sama kata per kata di petunjuk worker, planner, dan mandor; sebuah tes gagal bila salah satunya diubah sendirian.
- [ ] Aturan tes di latar belakang ditulis sama kata per kata di worker dan reviewer; sebuah tes gagal bila salah satunya diubah sendirian.
- [ ] Reviewer strict diminta menyebut di putusannya setiap butir yang hanya dinilai dengan membaca (Q1, pilihan C); ia tidak diberi aturan "tes yang sudah lulus saat diserahkan tidak dijalankan ulang".
- [ ] Semua tes lulus, termasuk tes anggaran kata untuk setiap brief dan petunjuk mandor.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Reviewer standard punya dua aturan yang tidak dimiliki reviewer strict (untuk uang, login, data): (1) tes yang sudah lulus saat diserahkan tidak dijalankan ulang; (2) butir yang hanya dinilai dengan membaca disebut di putusan. Contoh: reviewer strict bisa menilai butir hanya dengan membaca tanpa menyebutnya. A: biarkan, dianggap disengaja; celah itu tetap. B: beri keduanya; (1) bertabrakan dengan strict yang menjalankan semua tes setelah merusak kode. C: beri hanya (2); butir yang tak dijalankan selalu terlihat. Saran: C, menutup celah nyata tanpa bentrok. Pilih mana?
  → C — reviewer strict diberi hanya aturan 'sebut butir yang hanya dinilai dengan membaca'; aturan 'tes yang sudah lulus tidak dijalankan ulang' tidak diberikan karena bentrok dengan strict yang merusak kode lalu menjalankan semua tes. (owner, 2026-12-09)

## Decisions
- Lane standard: mengubah aturan tiga peran agen dan menambah tes penjaga; reviewer memastikan tidak ada aturan yang hilang
- Menunggu 261209043701 (blocked_by): kalimat batas bisnis/teknis yang disatukan juga masuk petunjuk mandor, yang baru punya ruang setelah 261209043701 masuk main. Tiket ini pemilik tunggal kalimat itu di worker, planner dan mandor.
- Penjaga 'tidak bisa berbeda diam-diam': satu kalimat inti (definisi keputusan bisnis terbuka, contoh kewajiban teknis, contoh biaya mitra) disimpan sekali di tes sebagai teks yang diharapkan dan dicocokkan (spasi dinormalkan) di roles/worker.md, roles/planner.md dan skills/kerjaan2/SKILL.md; kalimat perintah di sekelilingnya boleh berbeda per peran. Sama untuk aturan tes di latar belakang di worker dan reviewer. Panjang kalimat inti tidak melebihi versi terpanjang sekarang, supaya tidak ada brief yang melewati batas.

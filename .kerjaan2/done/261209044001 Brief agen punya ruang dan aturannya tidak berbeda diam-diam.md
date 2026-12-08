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

- [x] Brief planner menyisakan sedikitnya 100 kata dari batas 1.500.
- [x] Brief planner tidak lagi memuat apa yang terjadi pada pemeriksaan tangan seminggu setelah tiket masuk main; setiap aturan ketergantungan antar tiket (menunggu hasil tiket lain, pekerjaan dasar yang berjalan sendiri, berjalan berdampingan dengan alasan, serial sebagai bawaan) tetap ada.
- [x] Worker membaca bahwa pertanyaan hanya untuk keputusan bisnis yang terbuka sebelum membaca cara-cara menangani keraguan.
- [x] Reviewer diberi tahu, seperti worker, untuk tidak menjalankan tes dua kali bila tes pindah ke latar belakang.
- [x] Batas antara keputusan bisnis dan kewajiban teknis, dengan contohnya, ditulis sama kata per kata di petunjuk worker, planner, dan mandor; sebuah tes gagal bila salah satunya diubah sendirian.
- [x] Aturan tes di latar belakang ditulis sama kata per kata di worker dan reviewer; sebuah tes gagal bila salah satunya diubah sendirian.
- [x] Reviewer strict diminta menyebut di putusannya setiap butir yang hanya dinilai dengan membaca (Q1, pilihan C); ia tidak diberi aturan "tes yang sudah lulus saat diserahkan tidak dijalankan ulang".
- [x] Semua tes lulus, termasuk tes anggaran kata untuk setiap brief dan petunjuk mandor.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Reviewer standard punya dua aturan yang tidak dimiliki reviewer strict (untuk uang, login, data): (1) tes yang sudah lulus saat diserahkan tidak dijalankan ulang; (2) butir yang hanya dinilai dengan membaca disebut di putusan. Contoh: reviewer strict bisa menilai butir hanya dengan membaca tanpa menyebutnya. A: biarkan, dianggap disengaja; celah itu tetap. B: beri keduanya; (1) bertabrakan dengan strict yang menjalankan semua tes setelah merusak kode. C: beri hanya (2); butir yang tak dijalankan selalu terlihat. Saran: C, menutup celah nyata tanpa bentrok. Pilih mana?
  → C — reviewer strict diberi hanya aturan 'sebut butir yang hanya dinilai dengan membaca'; aturan 'tes yang sudah lulus tidak dijalankan ulang' tidak diberikan karena bentrok dengan strict yang merusak kode lalu menjalankan semua tes. (owner, 2026-12-09)

## Decisions
- Lane standard: mengubah aturan tiga peran agen dan menambah tes penjaga; reviewer memastikan tidak ada aturan yang hilang
- Menunggu 261209043701 (blocked_by): kalimat batas bisnis/teknis yang disatukan juga masuk petunjuk mandor, yang baru punya ruang setelah 261209043701 masuk main. Tiket ini pemilik tunggal kalimat itu di worker, planner dan mandor.
- Penjaga 'tidak bisa berbeda diam-diam': satu kalimat inti (definisi keputusan bisnis terbuka, contoh kewajiban teknis, contoh biaya mitra) disimpan sekali di tes sebagai teks yang diharapkan dan dicocokkan (spasi dinormalkan) di roles/worker.md, roles/planner.md dan skills/kerjaan2/SKILL.md; kalimat perintah di sekelilingnya boleh berbeda per peran. Sama untuk aturan tes di latar belakang di worker dan reviewer. Panjang kalimat inti tidak melebihi versi terpanjang sekarang, supaya tidak ada brief yang melewati batas.
- Penjaga kalimat bersama mencocokkan teks berkas mentah (placeholder {k2} {id} tetap) dengan spasi dinormalkan; kalimat perintah di sekitarnya boleh berbeda per peran.

## Handoff
Dua aturan yang dibaca beberapa peran kini satu teks kata per kata: batas keputusan bisnis terbuka (dengan contoh tawaran dan biaya mitra) di worker, planner dan SKILL mandor; aturan tes di latar belakang di worker dan reviewer. SHARED_RULES di tests/k2.test.mjs menyimpan teks itu; mengubahnya di satu berkas saja membuat tes gagal, jadi ubah semua salinan dan konstanta bersama. Worker membaca batas bertanya sebelum tiga cara menangani keraguan. Brief planner dipadatkan ke 1.400 kata (bagian ketergantungan, aturan pemeriksaan tangan seminggu dibuang) dan tes menjaga sisa 100 kata. Reviewer strict kini wajib menyebut butir yang hanya dinilai dengan membaca (Q1 C), tanpa aturan tidak menjalankan ulang tes.

## Review
- 2026-12-09 standard, round 1, at 4e0087f: passed.
  1: hitung kata dengan roleText+briefCombos di salinan HEAD: planner 1.400 (main 1.500), sisa 100
  2: k2 brief --role planner di repo coba: tak ada 'a week'/'unanswered'; serial bawaan, blocked_by, solo=true, --together dengan alasan, 'Pieces sharing a file or data are not split' tetap ada
  3: brief worker mode first: '`ask` is only for an open business decision' (posisi 690) dan definisinya (1060) sebelum 'Cheap to undo' (1266), 'Cannot be undone', 'A question that changes nothing'
  4: brief reviewer standard/strict x first/round2 semuanya memuat 'never start it twice' (main: tidak)
  5: di salinan, SKILL.md saja diubah (',' jadi ';'): tes kalimat bersama gagal menyebut hanya SKILL.md; dipulihkan, lulus
  6: di salinan, reviewer.md saja diubah (hapus ':'): tes gagal menyebut hanya roles/reviewer.md; dipulihkan, lulus
  7: brief reviewer strict first/round2 memuat 'name each such line in your verdict' dan tidak memuat 'not run again'/'already passed' (Q1, pilihan C)
  8: suite penuh lulus saat submit pada isi ini (1fbc54d733), tidak diulang; tes anggaran dan 4 tes baru dijalankan lewat k2 test: 6 lulus; hitungan sendiri: worker terbesar 1.431, reviewer terbesar 1.375, mandor 2.291
  note: pemadatan planner juga membuang 'a ticket in flight is never yours to change' dan langkah 'list the files and data each piece touches' sebelum memecah; bukan butir Done when, aturan pertama tidak dijaga kode (follow-up F1)
  note: tidak ada pemeriksaan selain perintah tes di repo ini (tanpa CI/script lain)

## Follow-ups
- F1 [open] Brief planner (roles/planner.md, ronde jawaban langkah 1) kehilangan kalimat 'a ticket in flight is never yours to change' saat dipadatkan di tiket 261209044001. Aturan itu tidak dijaga kode: core/roles.mjs hanya membatasi move planner ke backlog/todo, dan planner tetap bisa menyunting berkas tiket yang sedang dikerjakan. Pertimbangkan mengembalikannya dalam satu kalimat pendek (planner kini 1.400 dari 1.500 kata) atau menjaganya di k2.

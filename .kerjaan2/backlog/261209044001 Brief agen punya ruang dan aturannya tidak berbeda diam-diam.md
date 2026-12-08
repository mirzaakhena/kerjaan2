---
type: task
priority: medium
lane: standard
blocked_by: []
related: []
touches: []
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

## Done when

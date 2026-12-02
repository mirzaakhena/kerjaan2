---
type: task
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-02 10:03
---

## Background

Skill `kerjaan2` sekarang menyuruh pialang mengajukan setiap keputusan ke pemilik lewat dialog pilihan (`AskUserQuestion`, rekomendasi di urutan pertama). Pemilik (2026-12-02, sesi di proyek skeleto, setelah menjawab sekitar 25 pertanyaan dengan cara tertulis satu per satu) menyatakan cara tertulis jauh lebih baik: dialog pilihan memang cepat, tetapi pemilik melewatkan banyak hal, terutama keputusan yang tidak ia pahami. Dengan tulisan, pemilik bisa berhenti dan bertanya ("kenapa begitu?", "tunjukkan bentuknya di kode"), dan beberapa rekomendasi pialang berubah karena pertanyaan itu. Di proyek skeleto cara ini sudah dijalankan lewat memori proyek, tetapi sesi lain yang memakai plugin tanpa memori itu tetap mengikuti skill. Pemilik ingin cara ini menjadi standar untuk semua proyek.

## Request

Tetapkan di skill `kerjaan2` bahwa semua pertanyaan ke pemilik diajukan satu per satu, tertulis dalam prosa, tanpa dialog pilihan, dengan istilah dan akibat keputusannya dijelaskan. Ini berlaku untuk pertanyaan yang muncul saat pekerjaan (`OWNER`), pertanyaan perencana, isi kotak masuk, dan setiap keputusan lain, kecuali pemilik meminta bentuk lain.

## Done when

- [ ] Skill tidak lagi menyuruh memakai `AskUserQuestion` atau dialog pilihan di mana pun (bagian pemilik, baris `OWNER`, perencana, kotak masuk); pencarian `AskUserQuestion` di skill, peran, dan dokumen tidak menemukan perintah itu.
- [ ] Aturan baru tertulis jelas: satu pertanyaan sekali; rekomendasi dan alasannya lebih dulu; istilah, singkatan, dan nama aturan yang mungkin tidak dikenal pemilik dijelaskan dengan contoh bila perlu; akibat tiap pilihan disebut.
- [ ] Bila ada banyak pertanyaan, pialang mengurutkannya dan menanyakan yang menghalangi pekerjaan lebih dulu, tidak semuanya sekaligus; yang menunggu gelombang atau tiket berikutnya ditahan sampai mendekati antrean.
- [ ] Bila pemilik bertanya balik di tengah, pialang menjawab pertanyaan itu lebih dulu dengan contoh nyata dari kode atau tiket (bukan dari ingatan), lalu mengulang pertanyaan semula; bila jawaban pemilik berubah, `k2 answer` mencatat perubahan itu dengan jelas dan jawaban yang lama tidak menyesatkan pekerja.
- [ ] Jawaban pemilik dicatat dengan kata-katanya sendiri lewat `k2 answer`, dan aturan baru ditulis dalam bahasa Inggris di skill seperti bagian lain.
- [ ] `README.md`, `docs/`, dan `CLAUDE.md` yang menyebut cara bertanya sebelumnya diperbarui, dan seluruh tes lulus.
- [ ] (owner) Dalam sesi baru yang memakai plugin ini, sebuah pertanyaan datang tertulis, satu per satu, tanpa dialog pilihan.

## Out of scope

Mengubah cara kerja perintah `k2` selain pencatatan jawaban yang berubah; mengubah isi kotak masuk.

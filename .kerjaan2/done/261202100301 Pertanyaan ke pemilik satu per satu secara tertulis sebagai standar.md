---
type: task
priority: medium
lane: standard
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

- [x] Skill tidak lagi menyuruh memakai `AskUserQuestion` atau dialog pilihan di mana pun (bagian pemilik, baris `OWNER`, perencana, kotak masuk); pencarian `AskUserQuestion` di skill, peran, dan dokumen tidak menemukan perintah itu.
- [x] Aturan baru tertulis jelas: satu pertanyaan sekali; rekomendasi dan alasannya lebih dulu; istilah, singkatan, dan nama aturan yang mungkin tidak dikenal pemilik dijelaskan dengan contoh bila perlu; akibat tiap pilihan disebut.
- [x] Bila ada banyak pertanyaan, pialang mengurutkannya dan menanyakan yang menghalangi pekerjaan lebih dulu, tidak semuanya sekaligus; yang menunggu gelombang atau tiket berikutnya ditahan sampai mendekati antrean.
- [x] Bila pemilik bertanya balik di tengah, pialang menjawab pertanyaan itu lebih dulu dengan contoh nyata dari kode atau tiket (bukan dari ingatan), lalu mengulang pertanyaan semula; bila jawaban pemilik berubah, `k2 answer` mencatat perubahan itu dengan jelas dan jawaban yang lama tidak menyesatkan pekerja.
- [x] Jawaban pemilik dicatat dengan kata-katanya sendiri lewat `k2 answer`, dan aturan baru ditulis dalam bahasa Inggris di skill seperti bagian lain.
- [x] `README.md`, `docs/`, dan `CLAUDE.md` yang menyebut cara bertanya sebelumnya diperbarui, dan seluruh tes lulus.
- [ ] (owner) Dalam sesi baru yang memakai plugin ini, sebuah pertanyaan datang tertulis, satu per satu, tanpa dialog pilihan.

## Out of scope

Mengubah cara kerja perintah `k2` selain pencatatan jawaban yang berubah; mengubah isi kotak masuk.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- Jawaban yang berubah dicoret di tempat, tidak dihapus: riwayat keputusan pemilik tetap terbaca, sedangkan pengerja melihat jelas mana yang berlaku. Status blocking asal dibaca dari log karena record hanya menyimpan status terakhir.

## Manual checks
- M1 [unchecked] (item 7) 1. Setelah tiket ini masuk main, jalankan /plugin update kerjaan2 dan buka sesi baru (versi 0.22.0).
  2. Di proyek yang punya papan, minta pialang mengisi antrean dari backlog atau tanyakan apa yang menunggu Anda.
  3. Seharusnya pertanyaan datang sebagai tulisan biasa, satu per satu, diawali rekomendasi dan alasannya, dengan akibat tiap pilihan dan istilah dijelaskan; tidak ada dialog pilihan yang muncul.
  Not checked: no answer 7 days after the ticket landed; closed 2026-12-09. Not counted as passed.

## Handoff
Skill kerjaan2 bagian The owner kini menetapkan semua pertanyaan ke pemilik tertulis dalam prosa, satu per satu, tanpa dialog pilihan: rekomendasi dan alasan dulu, akibat tiap pilihan, istilah dijelaskan; yang menghalangi pekerjaan ditanya dulu; pertanyaan balik dijawab dari kode atau tiket lalu pertanyaan diulang. k2 answer pada pertanyaan yang sudah dijawab kini mencatat perubahan: jawaban lama dicoret (~~→ ...~~ changed below), yang baru ditandai '→ changed:'; bila pertanyaan itu dulu blocking dan tiket sedang berjalan, wajib --agrees atau --differs (dibaca dari log 'question'). Yang tidak boleh rusak: alur --agrees/--differs jawaban pertama, anggaran 6.000 kata (kini sekitar 5.875). README, CLAUDE.md, blueprint diperbarui; versi 0.22.0.

## Review
- 2026-12-02 standard, round 1, at dea4fd0: passed.
  1: grep AskUserQuestion/multiple-choice/dialog pilihan di worktree hanya menemukan uji baru, catatan blueprint, dan kalimat larangan di SKILL.md; uji 'the foreman puts every question...' lulus atas skills, roles, agents.
  2: SKILL.md bagian The owner: prosa satu per satu, rekomendasi dan alasan dulu, akibat tiap pilihan, istilah dijelaskan dengan contoh; uji pola teks lulus.
  3: SKILL.md: yang menghalangi kerja ditanya dulu, yang menunggu gelombang/tiket berikutnya ditahan; uji teks lulus.
  4: Dua uji baru lulus; percobaan di salinan: tiga answer berantai (agrees, agrees, differs) mencoret dua jawaban lama, yang berlaku '→ changed: C', tiket ke in_progress, k2 next memberi RESUME. 'Jawab dari kode lalu ulang' dinilai dengan membaca.
  5: SKILL.md (Inggris) menyuruh mencatat jawaban dengan kata-kata pemilik lewat k2 answer; dibaca.
  6: README, CLAUDE.md, blueprint diperbarui; versi 0.22.0; seluruh uji lulus pada 89264d8417 (brief); uji terkait dan anggaran kata diulang di salinan, lulus.
  7: (owner) M1 berisi langkah dari awal sampai yang harus terlihat.
  note: answer --agrees atas jawaban yang diubah: pesan die bilang 'nothing moves', tetapi kode mengatur ulang passedAt dan mencetak 'joins the merge queue'. Tidak merusak. Tak ada skrip/CI lain selain perintah uji.

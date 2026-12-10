---
type: feature
priority: medium
lane: standard
blocked_by: []
related: [261210125601, 261210154102, 261210154103]
touches: [roles/worker.md, core/cmd-hook.mjs, skills/kerjaan2/SKILL.md, docs/blueprint.md, tests/k2.test.mjs]
created: 2026-12-10 10:13
---

## Background

Asal: pesan dari sesi Nukitu (nukitu-5f) kepada mandor, 10 Desember 2026,
dengan usulan lengkap dan buktinya di `/Users/mirza/Workspace/nukitu-lab/_lab/usulan-kerjaan2.md` (bahan lab di folder yang
sama). Pesan itu menyebut usulan ini sudah disetujui pemilik; mandor belum
mendengarnya langsung dari pemilik.

Masalah (dari usulan, bagian 1): di Nukitu satu planner membuat 31 tiket
pemindahan ke database dalam 4 detik. Tiket uang (054904) dijadwalkan
sebelum tiket Kontrak, padahal angka "uang ditahan" di Saldo dihitung dari
Kontrak, sehingga Done when tiket uang bertentangan dengan Out of scope-nya.
Worker melihatnya tetapi tetap membangun, karena aturannya "jangan berhenti
menunggu pemilik; bangun pilihan yang kamu rekomendasikan". Di lab, dua
lari ulang membangun sekitar 1.900 baris mekanisme cacat; dengan aturan
"survei dulu" worker menemukan urutan yang salah dalam 2 menit tanpa menulis
kode.

Usulan: langkah pertama worker adalah survei (tiket, Done when, Decisions,
kode yang akan disentuh, tiket lain lewat `k2 show`/`k2 ls`), dengan hasil
LANJUT, URUTAN (ada yang harus lebih dulu, bukti berkas:baris), BERTENTANGAN
(butir yang tak mungkin terpenuhi bersamaan) atau PERTANYAAN (uang pengguna,
menghapus data, mengubah yang dilihat pengguna, memilih antara dua perilaku
yang sama-sama lulus tes). Untuk URUTAN dan BERTENTANGAN worker berhenti
tanpa kode, tiket kembali ke antrean menunggu planner, lewat perintah baru
seperti `k2 flag <id> --order|--conflict "<alasan + bukti>"`. Aturan "bangun
pilihan yang kamu rekomendasikan" dibatasi pada yang murah dibatalkan.

Catatan mandor: usulan ini mengubah keputusan blueprint bahwa worker tidak
pernah berhenti menunggu pemilik; perubahan itu milik pemilik. Brief worker
terbesar sekarang 1.431 dari 1.500 kata, jadi aturan baru butuh ruang.

Pemilik (10 Desember 2026, lewat mandor): meminta tiket ini dijalankan
sekarang. Planner memecahnya: tiket ini hanya jalur utama (survei, lalu
berhenti untuk URUTAN dan BERTENTANGAN lewat jalur "berhenti" yang sudah
ada). Ditunda: perintah `k2 flag` yang mengembalikan tiket ke planner
(261210154102) dan hasil PERTANYAAN, worker tidak membangun tebakan untuk
keputusan bisnis yang tak bisa dibatalkan (261210154103).

## Request

Langkah pertama worker adalah survei: membaca tiket, Done when, Decisions,
kode yang akan disentuh, dan tiket lain yang terkait (hanya membaca), sebelum
menulis kode. Bila ada yang harus selesai lebih dulu (URUTAN) atau dua butir
yang tidak mungkin terpenuhi bersamaan (BERTENTANGAN), worker tidak menulis
kode: ia mencatat alasan dan buktinya di tiket lalu berhenti, tiketnya
menunggu pemilik tanpa memakai tempat, dan antrean jalan terus. Selain itu
ia bekerja seperti biasa.

## Done when

- [x] Brief worker menjadikan survei langkah pertama, sebelum kode apa pun: tiket, Done when, Decisions, kode yang akan disentuh, dan tiket terkait lewat `k2 show` / `k2 ls`.
- [x] Brief worker menyebut dua hasil survei yang menghentikan pekerjaan, URUTAN (ada yang harus lebih dulu, dengan bukti berkas:baris) dan BERTENTANGAN (dua butir Done when, atau Done when dengan Out of scope, tidak mungkin terpenuhi bersamaan), serta yang ia lakukan: tidak menulis kode, mencatat alasan dan bukti di tiket, melaporkan STOPPED dengan alasan itu.
- [x] Di papan coba, worker yang berhenti dengan cara itu: setelah mandor melepasnya sebagai berhenti, `k2 next` menyebut tiketnya menunggu pemilik dengan alasan tersebut, tiket itu tidak memakai tempat, dan tiket berikutnya di antrean bisa dimulai.
- [x] Pesan yang menahan worker berhenti sebelum menyerahkan tidak lagi bertentangan dengan aturan ini: ia mengizinkan STOPPED karena URUTAN atau BERTENTANGAN.
- [x] Teks mandor tentang laporan STOPPED mencakup penghentian karena survei.
- [x] Cetak biru bagian "Saat ragu" mencatat perubahan keputusan "pengerja tidak pernah berhenti menunggu" untuk dua hasil ini, dengan kata pemilik dan tanggalnya.
- [x] Setiap brief dan teks mandor tetap dalam anggaran katanya, dan seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Assumptions
- A1 [business] Pemilik menyetujui perubahan 'worker tidak pernah berhenti menunggu pemilik' untuk dua kasus saja, URUTAN dan BERTENTANGAN; untuk keputusan bisnis yang tak bisa dibatalkan worker masih membangun pilihan yang ia sarankan sampai 261210154103 dikerjakan
  Why: Pemilik meminta tiket ini dijalankan sekarang; arah pemilik di 261210125601 adalah jalur utama dulu, kasus lebih dalam belakangan
  If wrong: Kerjakan 261210154103 sekarang, atau hapus penghentian survei dari brief worker
- A2 [business] Tiket yang dihentikan survei menunggu pemilik (bukan planner) di pagi hari; pemilik memutuskan coba lagi setelah tiketnya diperbaiki, atau membatalkannya
  Why: Jalur 'berhenti' yang ada sudah membawa tiket ke pemilik dan membebaskan tempatnya; planner tidak boleh mengubah tiket di in_progress
  If wrong: Kerjakan 261210154102 (k2 flag ke planner)

## Decisions
- Lane standard: teks agen, pesan pengait dan cetak biru; mengubah keputusan pemilik tentang kapan worker berhenti
- Menunggu 261210125601 masuk main (serial): keduanya menyunting brief worker dan anggaran katanya yang tinggal sedikit
- Jalur utama memakai mesin yang ada: worker mencatat k2 decide <id> 'Survei: URUTAN|BERTENTANGAN — <alasan, berkas:baris>' lalu melaporkan STOPPED — <alasan>; mandor menjalankan k2 release <id> worker --stopped seperti sekarang, dan tiket menunggu pemilik tanpa memakai tempat. Tidak ada perintah k2 baru; k2 flag ditunda ke 261210154102
- Survei menyebut hasilnya dalam laporan hanya bila berhenti; LANJUT tidak dicatat agar tidak menambah langkah. Survei boleh membaca tiket lain lewat k2 show dan k2 ls, yang sudah boleh dipakai worker
- Anggaran: survei harus muat di brief worker setelah 261210125601; ganti 'Read the project's own rules ... then only as much code as the change needs' di langkah 1 dengan langkah survei, bukan menambah langkah baru. Kata 'only when the work is truly impossible' di aturan STOPPED dan di pesan pengait SubagentStop diperluas ke dua hasil survei

## Handoff
Brief worker mode first: langkah 1 kini survei hanya-baca (aturan proyek, tiket dengan Done when dan Decisions, kode yang akan disentuh, tiket terkait lewat k2 ls/show). ORDER (ada yang harus masuk dulu, berkas:baris) atau CONFLICT (dua butir Done when, atau satu dengan Out of scope, tak bisa bersamaan) menghentikan worker: tanpa kode, k2 decide 'Survey: ...', lapor STOPPED. Mandor melepasnya dengan --stopped seperti biasa; tak ada perintah baru. Langkah 1 ada di blok '@@ mode:first' sendiri agar brief answered/resubmit/amended tetap kecil: worker strict first kini 1.499 dari 1.500 kata, jadi tambahan di sana butuh pemangkasan. Pesan SubagentStop (core/cmd-hook.mjs) dan baris STOPPED di SKILL.md mengizinkan penghentian ini; 261210154102 dan 261210154103 dibangun di atasnya.

## Review
- 2026-12-10 standard, round 1, at 634316c: passed.
  1: papan coba /tmp/k2-try: k2 brief --role worker (mode first) mencetak langkah 1 'Survey before any code, only reading' dengan CLAUDE.md/AGENTS.md, Done when, Decisions, kode yang disentuh, k2 ls / k2 show
  2: brief yang sama menyebut ORDER (bukti file:line) dan CONFLICT (dua Done when, atau satu dengan Out of scope), lalu tanpa kode, k2 decide 'Survey: ...', lapor STOPPED dengan alasan itu; aturan STOPPED di blok always juga diperluas
  3: papan coba: start A, agent, decide + release worker --stopped 'Survei: URUTAN ...'; k2 next menulis 'OWNER A its worker stopped: Survei: URUTAN ...' dan 'START B'; k2 start B -> STARTED
  4: tes 'a worker surveys first...' dijalankan di salinan dan lulus; ia membaca reason pengait SubagentStop yang kini mengizinkan STOPPED untuk ORDER/CONFLICT. Pengait tidak bisa saya jalankan langsung (dijaga untuk peninjau)
  5: dinilai dari membaca: SKILL.md baris STOPPED kini mencakup survei (ORDER/CONFLICT) dengan k2 release --stopped
  6: dinilai dari membaca: blueprint bagian 5 'Saat ragu' mencoret 'tanpa kecuali' dan menunjuk bagian baru yang mengutip kata pemilik 10 Desember 2026 ('dijalankan sekarang'); baris Worker di tabel keberatan ikut diubah
  7: seluruh tes lulus saat submit pada isi yang sama (1fd11826d6); uji anggaran kata dijalankan ulang di salinan dan lulus
  note: roles/worker.md baris 19 masih tegas '**You never stop to wait for the owner**' tanpa pengecualian survei; langkah 1 dan baris 50 menjelaskannya, tapi kalimat itu bisa dibaca bertentangan. Rapikan saat 261210154103 menyentuh aturan itu (brief strict first 1.499/1.500)
  note: mode answered/resubmit/amended kini tanpa langkah 1; teksnya memang menyuruh mulai dari langkah 2, jadi bukan regresi

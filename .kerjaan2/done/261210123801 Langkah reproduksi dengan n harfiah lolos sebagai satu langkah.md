---
type: bug
priority: medium
lane: standard
blocked_by: []
related: [261210114701]
touches: [core/cmd-record.mjs, core/cli.mjs, tests/k2.test.mjs]
created: 2026-12-10 12:38
---

## Background

Perintah followup defect menerima --steps berisi garis miring terbalik-n harfiah (bukan ganti baris sungguhan) sebagai satu langkah, sehingga How to reproduce tiket baru berisi satu baris '1. Buat faktur.\n2. Cetak: 60.' dan aturan satu langkah per baris terlewati. Bantuan k2 sendiri menulis contoh --steps "1. ...\n2. ...", bentuk yang di shell dengan tanda kutip ganda menghasilkan persis kasus ini. Langkah: 1. Di repo dengan papan k2 dan satu tiket, jalankan: k2 followup <id> defect "Judul" "Masalah." --steps "1. Buat faktur.\n2. Cetak: 60." 2. Buka tiket backlog yang lahir: How to reproduce berisi satu baris dengan \n harfiah, padahal seharusnya ditolak atau dipecah jadi dua langkah.

Lahir dari tindak lanjut F1 tiket 261210114701.

## How to reproduce

1. Di repo dengan papan k2 dan satu tiket, jalankan `k2 followup <id> defect "Judul" "Masalah." --steps "1. Buat faktur.\n2. Cetak: 60."` (dengan `\n` diketik sebagai teks).
2. Buka tiket backlog yang lahir: How to reproduce berisi satu baris yang memuat `\n` harfiah, bukan dua langkah.
3. Jalankan `k2 help`: baris contoh `followup` terbelah menjadi dua baris.

## Request

Langkah reproduksi yang ditulis dengan `\n` sebagai teks tidak lagi lolos
diam-diam sebagai satu langkah, dan contoh di `k2 help` menunjukkan cara
memberi langkah yang benar-benar berhasil di shell, dalam satu baris bantuan
yang utuh.

## Done when

- [x] `k2 followup <id> defect ... --steps "1. A.\n2. B."` dengan `\n` diketik sebagai teks menghasilkan dua langkah bernomor di How to reproduce, atau ditolak dengan pesan yang menyebut cara yang benar; tidak ada lagi satu baris berisi `\n` harfiah.
- [x] Langkah yang diberikan dengan baris baru sungguhan tetap diterima seperti sekarang.
- [x] `k2 help` menampilkan baris `followup` utuh, dan contoh `--steps`-nya, bila disalin ke shell, menghasilkan tiket dengan langkah yang benar.
- [x] Seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Assumptions
- A1 [technical] \n yang diketik sebagai teks hanya dibaca sebagai ganti baris bila langsung diikuti nomor langkah (mis. \n2. ); di tempat lain tetap teks penemu
  Why: Langkah sah bisa memuat \n sebagai teks (seperti tiket ini sendiri); dipecah otomatis lebih ramah daripada ditolak
  If wrong: Ganti pemecahan di reproSteps (core/cmd-record.mjs) dengan penolakan yang menyebut cara yang benar

## Handoff
reproSteps (core/cmd-record.mjs) kini membaca satu atau lebih \n yang diketik sebagai teks, bila diikuti angka atau di akhir masukan, persis seperti ganti baris sungguhan: baris kosong dibuang, '2.B.' ditolak seperti biasa, nomor diperiksa berurutan setelah pemecahan. \n di tengah teks langkah tetap teks penemu. Contoh --steps di HELP (core/cli.mjs) ditulis dengan \\n di template literal supaya tercetak sebagai \n dan baris followup tetap satu baris; contoh itu diuji lewat shell sungguhan di tes. Yang tidak boleh rusak: langkah dengan ganti baris sungguhan tetap diterima apa adanya.

## Review
- 2026-12-10 standard, round 1, at 86280e6: sent back.
  1: Pemecahan \n-teks di reproSteps (regex /\s*\\n\s*(?=\d+\.\s)/) tidak setara dengan baris baru sungguhan; dua masukan lolos diam-diam dengan \n harfiah. (a) --steps "1. A.\n\n2. B." -> exit 0, langkah 1 jadi '1. A.\n' (\n harfiah tersisa; regex hanya memakan satu \n); dengan baris baru sungguhan hasilnya bersih '1. A.'/'2. B.'. (b) --steps "1. A.\n2.B." -> exit 0, satu langkah '1. A.\n2.B.' (lookahead menuntut spasi); dengan baris baru sungguhan '2.B.' ditolak: 'this line is not one: 2.B.'. Arah: pecah pada satu atau lebih \n-teks yang diikuti angka, mis. /\s*(?:\\n\s*)+(?=\d)/, agar '2.B.' sampai ke pemeriksaan nomor; tambahkan kedua kasus ke tes. '1. A.\nB terjadi.' tetap teks sesuai A1, bukan temuan.
  2: terpenuhi; di repo coba langkah dengan baris baru sungguhan menghasilkan dua langkah apa adanya, juga dengan baris kosong di antaranya.
  3: terpenuhi; k2 help menampilkan baris followup utuh; contoh --steps-nya dijalankan lewat zsh dan bash di repo coba: tiket lahir dengan '1. <step>' / '2. <what happens>'.
  4: tes penuh lulus saat k2 submit pada konten yang sama (ebb8e8e8ae); tidak dijalankan ulang.
  note: tidak ada AGENTS.md; CLAUDE.md tidak dilanggar; repo tak punya pemeriksaan lain selain perintah tes. A1 [technical] memilih pecah ketimbang tolak, keduanya diizinkan Done when 1; tidak memblokir.
- 2026-12-10 standard, round 2, at b22ca2d: passed.
  1: temuan ronde 1 diuji ulang di repo coba: "1. A.\n\n2. B." -> dua langkah bersih; "1. A.\n2.B." -> ditolak 'this line is not one: 2.B.' seperti baris baru sungguhan; "1. Buat faktur.\n2. Cetak: 60." -> dua langkah; "1. A.\n" -> '1. A.'; nomor terlewat ditolak; \n di tengah teks tetap teks (A1).
  2: kode berubah, dibuktikan ulang: langkah dengan baris baru sungguhan menghasilkan '1. A.'/'2. B.' apa adanya.
  3: core/cli.mjs tak berubah sejak ronde 1, dibawa; baris followup di k2 help masih utuh satu baris (dicek ulang).
  4: tes penuh lulus saat k2 submit pada konten yang sama (d635793a3d); tidak dijalankan ulang.
  note: '1. A.\nB terjadi.' (tanpa angka sesudah \n) tetap satu langkah, sesuai A1; bukan temuan.

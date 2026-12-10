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

- [ ] `k2 followup <id> defect ... --steps "1. A.\n2. B."` dengan `\n` diketik sebagai teks menghasilkan dua langkah bernomor di How to reproduce, atau ditolak dengan pesan yang menyebut cara yang benar; tidak ada lagi satu baris berisi `\n` harfiah.
- [ ] Langkah yang diberikan dengan baris baru sungguhan tetap diterima seperti sekarang.
- [ ] `k2 help` menampilkan baris `followup` utuh, dan contoh `--steps`-nya, bila disalin ke shell, menghasilkan tiket dengan langkah yang benar.
- [ ] Seluruh tes lulus.

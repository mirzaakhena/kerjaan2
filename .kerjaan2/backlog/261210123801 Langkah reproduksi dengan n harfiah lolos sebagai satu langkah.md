---
type: bug
priority: medium
lane: standard
blocked_by: []
related: [261210114701]
touches: []
created: 2026-12-10 12:38
---

## Background

Perintah followup defect menerima --steps berisi garis miring terbalik-n harfiah (bukan ganti baris sungguhan) sebagai satu langkah, sehingga How to reproduce tiket baru berisi satu baris '1. Buat faktur.\n2. Cetak: 60.' dan aturan satu langkah per baris terlewati. Bantuan k2 sendiri menulis contoh --steps "1. ...\n2. ...", bentuk yang di shell dengan tanda kutip ganda menghasilkan persis kasus ini. Langkah: 1. Di repo dengan papan k2 dan satu tiket, jalankan: k2 followup <id> defect "Judul" "Masalah." --steps "1. Buat faktur.\n2. Cetak: 60." 2. Buka tiket backlog yang lahir: How to reproduce berisi satu baris dengan \n harfiah, padahal seharusnya ditolak atau dipecah jadi dua langkah.

Lahir dari tindak lanjut F1 tiket 261210114701.

## How to reproduce

## Request

## Done when

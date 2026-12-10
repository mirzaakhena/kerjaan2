---
type: bug
priority: medium
lane: standard
blocked_by: []
related: [261210153001]
touches: []
created: 2026-12-10 17:18
---

## Background

Setelah tiket bisa diserahkan dengan perintah tesnya sendiri (k2 submit <id> --tests), tab Tests di viewer tetap melabeli setiap jalan yang tercatat 'test_command · submit/merge', padahal perintahnya milik tiket itu; perintahnya sendiri tampil benar. Ditemukan worker 261210153001. Langkah: 1. Serahkan tiket dengan k2 submit <id> --tests "<perintah tes tiket>". 2. Buka laci tiket itu, tab Tests: jalan tersebut berlabel 'test_command · submit', bukan perintah tes tiket.

Lahir dari tindak lanjut F1 tiket 261210153001.

## How to reproduce

## Request

## Done when

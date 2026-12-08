---
type: task
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 16:24
---

## Background

Pemilik (2026-12-08) bertanya: "Apakah kerjaan2 ini tighly coupling dengan claude? saya expect jawabannya 'tidak'." Lalu: "Untuk soal 'kerjaan2 tighly couple dengan claude-code' beserta penjelasanmu ini saya minta kamu buatkan tiketnya."

Prinsip 7 blueprint: "Inti netral. Format papan, CLI, dan teks peran tidak tahu apa-apa tentang Claude Code; plugin hanyalah adaptor." Pemeriksaan pialang pada hari yang sama, per lapisan: format papan (folder status, tiket markdown, log) dan teks peran (menyebut `CLAUDE.md` dan `AGENTS.md`) netral; skill pialang, hook, dan pembaca transkrip viewer memang adaptor Claude Code. Inti `k2` bocor di empat tempat:

1. `k2 next` mencetak istilah alat Claude Code: `subagent_type=kerjaan2:<peran>`, `SendMessage`, `run_in_background=true`, dan baris "then record it ... <agentId>" (`core/cmd-board.mjs`).
2. Papan membaca nomor sesi dari `CLAUDE_SESSION_ID` / `CLAUDE_CODE_SESSION_ID` (`core/board.mjs`).
3. `k2 history` menyarankan `claude --resume <session id>` (`core/cmd-work.mjs`).
4. Setelan model memakai nama model Claude (`sonnet`, `opus`).

Akibatnya, sistem agen lain bisa memakai format papan, teks peran, dan sebagian besar `k2`, tetapi butuh adaptor sendiri dan keempat kebocoran ini dirapikan. Relevan untuk repo baru yang akan diterbitkan untuk umum.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Kapan tiket 'Inti k2 netral terhadap Claude Code' (4 kebocoran: istilah alat Claude di k2 next, nomor sesi dari variabel Claude, saran claude --resume, nama model Claude) dikerjakan? Blueprint: repo baru ditulis ulang dari kerjaan2 setelah semua tiket perbaikan audit selesai, dan kebocoran ini dicatat untuk repo baru. A: sekarang di kerjaan2; kode yang dibawa sudah netral, tetapi bisa dikerjakan ulang saat ditulis ulang, dan keluaran k2 next yang dibaca setiap sesi pialang berubah. B: tetap di backlog sebagai pegangan rancangan repo baru; tak ada kerja ganda. Rekomendasi B: keempatnya kecil dan tertulis jelas.
  → B — tetap di backlog sebagai pegangan rancangan repo baru. (owner, 2026-12-08)

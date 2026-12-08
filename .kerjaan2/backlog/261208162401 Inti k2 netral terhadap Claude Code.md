---
type: task
priority: medium
lane: standard
blocked_by: []
related: []
touches: [core/cmd-board.mjs, core/board.mjs, core/cmd-work.mjs, core/cli.mjs, bin/k2, adapters/claude-code.mjs, docs/blueprint.md, README.md, tests/k2.test.mjs]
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

## Request

(Ditulis planner dari Background, untuk disetujui pemilik.)

Keempat kebocoran di Background ditutup: yang hanya berlaku di Claude Code dipindah dari inti `k2` ke satu adaptor Claude Code di luar `core/`. Di Claude Code, yang dicetak `k2` dan dibaca pialang tetap sama seperti sekarang; di luar Claude Code, `k2` memakai kata netral, sehingga sistem agen lain bisa memakai `k2` dengan adaptornya sendiri.

## Done when

- [ ] Di sesi Claude Code, `k2 next`, `k2 history`, dan pertanyaan setelan model mencetak yang sama seperti sekarang.
- [ ] Tanpa adaptor Claude Code, `k2 next` menyuruh mengirim atau melanjutkan agen dengan kata netral (peran, tiket, model bila ada, dan teks perintahnya), tanpa `subagent_type`, `SendMessage`, atau `run_in_background`.
- [ ] Nomor sesi di jejak tiket diberikan adaptor; tanpa adaptor ia bisa diberikan lewat variabel netral `K2_SESSION_ID`, dan inti tidak membaca variabel `CLAUDE_*`.
- [ ] `k2 history` menyarankan `claude --resume` hanya lewat adaptor Claude Code; tanpa adaptor tidak ada saran itu.
- [ ] Nama model Claude (sonnet, opus, haiku) tidak tertulis lagi di inti: bawaan model per peran dan daftar pilihannya datang dari adaptor, tanpa adaptor bawaannya `inherit`; papan yang sudah ada tetap memakai setelannya tanpa diubah.
- [ ] Sebuah tes memeriksa bahwa berkas inti, selain modul hook yang memang adaptor, tidak memuat istilah Claude Code; daftar istilahnya tertulis di tes itu.
- [ ] docs/blueprint.md (bagian 13 dan "Kebocoran terhadap Claude") menyebut letak adaptor dan bahwa keempat kebocoran sudah ditutup; README menyesuaikan.
- [ ] Seluruh tes lulus.

## Out of scope

Menulis adaptor untuk sistem agen lain; mengubah skill pialang, hook, atau pembaca transkrip viewer, yang memang adaptor Claude Code; mengganti nama alat.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Kapan tiket 'Inti k2 netral terhadap Claude Code' (4 kebocoran: istilah alat Claude di k2 next, nomor sesi dari variabel Claude, saran claude --resume, nama model Claude) dikerjakan? Blueprint: repo baru ditulis ulang dari kerjaan2 setelah semua tiket perbaikan audit selesai, dan kebocoran ini dicatat untuk repo baru. A: sekarang di kerjaan2; kode yang dibawa sudah netral, tetapi bisa dikerjakan ulang saat ditulis ulang, dan keluaran k2 next yang dibaca setiap sesi pialang berubah. B: tetap di backlog sebagai pegangan rancangan repo baru; tak ada kerja ganda. Rekomendasi B: keempatnya kecil dan tertulis jelas.
  → B — tetap di backlog sebagai pegangan rancangan repo baru. (owner, 2026-12-08)
- Q2 [answered] Q1 tiket ini dijawab B (8 Des): tetap di backlog sebagai pegangan repo baru. Kini pemilik meminta tiket ini disiapkan. Apakah jawaban itu diganti? (a) Kerjakan sekarang di kerjaan2: empat perubahan kecil; di Claude Code yang dicetak k2 dan dibaca pialang tetap sama (kontraknya kini menjamin itu, jadi kerugian yang disebut Q1 hilang), dan repo baru tinggal menyalin adaptornya. (b) Tetap B: tiket tetap di backlog, tidak ada kerja yang mungkin diulang saat repo baru ditulis. Rekomendasi (a), karena kerugian utama di Q1 tidak berlaku lagi; bila (b), tiket ini tidak masuk todo.
  → b — tetap ditunda; jawaban B tanggal 8 Desember tetap: tiket tetap di backlog sebagai pegangan rancangan repo baru. (owner, 2026-12-09)

## Decisions
- Lane standard: memindah teks dan bawaan antar modul; tidak menyentuh data tiket yang tersimpan, mudah dibatalkan
- Yang khusus Claude Code (kata kirim/lanjutkan agen, sumber nomor sesi, saran membuka sesi, nama dan bawaan model) pindah ke satu modul adaptor di luar core/ (mis. adapters/claude-code.mjs). Adaptor dipilih saat k2 berjalan di dalam Claude Code (mis. variabel CLAUDECODE yang dipasang Claude Code, dibaca di adaptor, bukan di core). Viewer tetap menampilkan nama model seperti sekarang
- Modul hook (core/cmd-hook.mjs) adalah adaptor Claude Code: worker boleh memindahnya keluar dari core/ atau menyebutnya sebagai satu-satunya pengecualian di tes kenetralan; pilihannya dicatat
- Tidak solo: tidak mengubah data papan maupun antarmuka yang dibaca viewer. Menunggu 261209043702 (sama-sama mengubah tests/k2.test.mjs). Boleh berjalan bersama 261208163701 (viewer/ dan tests/viewer.test.mjs saja); tidak bersama 261208151201, karena keduanya mengubah docs/blueprint.md

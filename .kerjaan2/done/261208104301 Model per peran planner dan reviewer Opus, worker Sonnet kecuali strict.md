---
type: task
priority: medium
lane: light
labels: []
blocked_by: [261208174501]
related: []
touches: [core/board.mjs, core/cmd-board.mjs, core/cmd-hook.mjs, README.md, docs/blueprint.md, tests/k2.test.mjs]
created: 2026-12-08 10:43
---

## Background

Sekarang hanya worker lajur light yang dikunci ke Sonnet; worker standard dan strict, reviewer, dan planner mengikuti model sesi (`inherit`). Sesi yang dibuka dengan Sonnet membuat planner dan reviewer ikut turun ke Sonnet tanpa disadari pemilik.

Pialang mengusulkan (2026-12-08): planner dan reviewer dikunci ke Opus; worker standard dicoba dengan Sonnet sambil diukur tingkat penolakan reviewer (sekarang 15,6% dari tiket yang ditinjau, `docs/audit-kemampuan.md` [C3]); worker strict tetap Opus. Pemilik: "Saya setuju atas pertanyaanmu." Mandor tetap model sesi yang dipilih pemilik; usulan pialang: Opus.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

## Request

Model bawaan per peran: planner dan reviewer Opus; worker lajur light dan standard Sonnet; worker lajur strict Opus. Mandor tetap memakai model sesi yang dipilih pemilik. Model setiap agen yang dikirim dicatat, supaya tingkat penolakan worker Sonnet bisa diukur (sekarang 15,6% dari tiket yang ditinjau, `docs/audit-kemampuan.md` [C3]).

## Done when

- [x] Bawaan di kode dan di `settings.yml` yang ditulis `k2 init`: `model_planner: opus`, `model_reviewer: opus`, `model_worker: sonnet`, `model_worker_light: sonnet`, dan setelan baru untuk worker strict dengan bawaan `opus`; semua tetap bisa diubah per proyek, termasuk ke `inherit`.
- [x] Baris DISPATCH `k2 next` mencetak model sesuai peran dan lajur tiket, termasuk worker strict.
- [x] Papan yang sudah ada yang masih memakai `inherit` ditanya sekali soal model per peran, lewat pengingat OWNER `k2 next` yang sama dan bersama pertanyaan isolasi tes dari tiket 261208174501, sampai `settings.yml` dijawab; papan baru langsung mendapat bawaan baru dan tidak ditanya (jawaban Q1, pilihan c).
- [x] Saat agen dikirim, modelnya dicatat di jejak tiket, sehingga `docs/audit/hitung.mjs` kelak bisa menghitung penolakan per model; tidak ada tampilan baru (jawaban Q2).
- [x] README dan blueprint mencatat keputusan ini (pemilik, 8 Desember 2026).
- [x] Ada uji otomatis untuk model tiap peran dan lajur; seluruh tes lulus.

## Out of scope

Model sesi mandor; mengubah `settings.yml` papan mana pun, termasuk papan repo ini (diubah mandor langsung setelah tiket ini masuk main).

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Papan yang sudah ada menulis model_worker: inherit dan model_reviewer/planner: inherit secara eksplisit di settings.yml, jadi bawaan baru tidak sampai ke sana. (a) Bawaan baru hanya untuk papan baru dan setelan yang tidak tertulis; papan lama, termasuk papan repo ini, diubah pemilik atau mandor di settings.yml masing-masing. Jelas dan tidak mengejutkan. (b) k2 menganggap inherit yang ditulis k2 init lama sebagai bawaan baru: semua papan langsung pindah, tetapi setelan yang tertulis diam-diam diabaikan. Rekomendasi (a).
  → c — papan lama ditanya sekali lewat pengingat k2 next, memakai mekanisme dan bersama pertanyaan parallel_tests (tiket 261208174501), jadi tiket ini menunggu tiket itu. Papan kerjaan2 diubah langsung setelah tiket ini masuk main. (owner, 2026-12-08)
- Q2 [answered] Bagaimana tingkat penolakan worker Sonnet diukur? Sekarang papan tidak mencatat model agen. (a) Hook yang mencatat agen yang dikirim juga mencatat modelnya di jejak tiket; skrip audit (docs/audit/hitung.mjs) bisa menghitung penolakan per model kelak; tidak ada tampilan baru. (b) Seperti (a), ditambah k2 status menampilkan tingkat penolakan per model: lebih cepat terlihat, kode dan uji lebih banyak. (c) Tidak dicatat: pengukuran hanya dari ingatan. Rekomendasi (a).
  → a — model dicatat di jejak tiket saat agen dikirim; dihitung lewat skrip audit, tanpa tampilan baru. (owner, 2026-12-08)

## Decisions
- Lane light: nilai bawaan setelan dan satu catatan di jejak; mudah dibalik
- Tidak menunggu apa pun dan tidak mengubah teks aturan: bisa berjalan bersamaan dengan tiket kode lain
- Menunggu 261208174501 (jawaban pemilik Q1, pilihan c): pertanyaan model untuk papan lama memakai pengingat OWNER yang dibangun tiket itu

## Handoff
Bawaan model: planner/reviewer opus, worker sonnet (light dan standard), model_worker_strict baru opus; modelFor memilihnya per lajur. Entri OWNER_SETTINGS.models hanya ditanya bila ada setelan model berisi inherit (OWNER_ASKS_WHEN), jadi papan baru tidak ditanya. Hook agent-sent mencatat model pada peristiwa agent di jejak (inherit bila tak diberikan; k2 agent manual tidak mencatat). Daftar kunci 'a, b and c' kini ditulis dengan koma. Jangan ubah settings.yml papan mana pun di tiket ini.

## Review
- 2026-12-08 conflict resolution, at 20734b2: passed.
  Bentrok hanya di blueprint: bagian model per peran (tiket ini) dan anggaran kata (261208180501) kini berurutan, penanda bentrok dibuang (git grep kosong). diff fcdac7e..HEAD sama dengan diff tiket terhadap merge-base (6 berkas, 128+/14-): perubahan main utuh, tak ada tambahan.

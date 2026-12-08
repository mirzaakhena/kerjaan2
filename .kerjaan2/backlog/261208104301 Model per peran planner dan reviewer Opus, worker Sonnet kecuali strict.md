---
type: task
priority: medium
lane: light
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 10:43
---

## Background

Sekarang hanya worker lajur light yang dikunci ke Sonnet; worker standard dan strict, reviewer, dan planner mengikuti model sesi (`inherit`). Sesi yang dibuka dengan Sonnet membuat planner dan reviewer ikut turun ke Sonnet tanpa disadari pemilik.

Pialang mengusulkan (2026-12-08): planner dan reviewer dikunci ke Opus; worker standard dicoba dengan Sonnet sambil diukur tingkat penolakan reviewer (sekarang 15,6% dari tiket yang ditinjau, `docs/audit-kemampuan.md` [C3]); worker strict tetap Opus. Pemilik: "Saya setuju atas pertanyaanmu." Mandor tetap model sesi yang dipilih pemilik; usulan pialang: Opus.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

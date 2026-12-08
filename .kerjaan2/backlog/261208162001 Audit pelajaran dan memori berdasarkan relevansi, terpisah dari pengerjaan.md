---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 16:20
---

## Background

Audit (`docs/audit-kemampuan.md`, K4 dan N9): `.kerjaan2/lessons.md` menyimpan 60 baris terakhir dan dicetak utuh ke setiap worker dan planner; di empat papan terbesar 1.298 sampai 1.549 kata, lebih panjang dari aturan worker (788 kata) dan di luar anggaran kata. Contoh di papan kerjaan2: 11 dari 25 pelajaran tentang galangan 3D; satu pelajaran basi ("Anggaran kata teks agen tinggal sekitar 2 kata", padahal kini 6.250).

Pemilik (2026-12-08): "Menurut saya harus ada review berkala terhadap 'lesson learn' ini. Jadi bukan diputuskan dari jumlah kata tetapi diputuskan dari relevansi. ... agent tidak perlu mengetahui yang yang tidak penting karena akan mengkontaminasi contextnya." "Audit ini bisa dilakukan secara terpisah dari pengerjaan project. Jadi bisa ada pilihan apakah mau menjalankan todo atau mengaudit 'lesson learn'. ... Dan audit ini bisa melibatkan user." "dalam hal ini claude juga punya memory. Saya merasa memory ini juga perlu diaudit secara berkala."

Bentuk yang disetujui pemilik ("P17 -> saya setuju bentuk yang kamu tawarkan"): pelajaran dirawat berdasarkan relevansi lewat audit terpisah dari pengerjaan; audit ditawarkan pialang saat papan kosong bila pelajaran melewati sekitar 400 kata (batas sebagai pemicu, bukan pemotong); pialang menilai tiap pelajaran (masih relevan, basi, digabung) dengan alasan satu baris, pemilik menyetujui secara keseluruhan dan hanya menilai satu per satu yang menyentuh cara kerja pemilik atau aturan bisnis; memori Claude proyek (`~/.claude/projects/<proyek>/memory/`) ikut diaudit dalam sesi yang sama, dengan pembagian: pelajaran untuk agen pekerja (jebakan proyek), memori untuk sesi pialang (cara kerja dan preferensi pemilik), satu fakta di satu tempat. Catatan: memori adalah fitur Claude Code, bukan milik papan.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-12-08 14:33
---

## Background

Ide dari diskusi pemilik di sesi kerjaan2-fa (2026-12-08), mengikuti pola AgentCoder (arXiv 2312.13010): satu agen menulis kode, agen lain menulis tes dari kontrak tanpa melihat kodenya. Nilai terbesarnya: tester yang tidak melihat kode tidak bisa diam-diam memilih jawaban untuk celah spesifikasi (mis. `units: 0` boleh atau ditolak), sehingga celah itu menjadi pertanyaan yang terlihat, bukan keputusan bisnis yang terkubur di kode. Kontrak yang cocok: `@UseCase` di Skeleto (Request dan Response per use case, `transitions`, fake bertipe kontrak gateway, nilai tak terduga lewat fake). Masalah terbuka dari diskusi itu: daftar gateway harus ikut kontrak; siapa yang boleh mengubah kontrak di tengah jalan; wasit bila tes gagal (kode atau tes yang salah); tester hanya melihat pesan gagal; biaya dua agen per tiket; kerjaan2 bersifat umum, repo tanpa kontrak tegas sulit.

Pemilik (2026-12-08): "Apakah dengan diawal foreman menilai atau bahkan bertanya kepada saya dulu 'apakah ini project dengan kontrak yang tegas atau tidak?' by default TIDAK. pengaturan ini lalu akan ditulis pada `settings.yml`. Kalau ada kontrak tegasnya, maka kita bisa libatkan tester (jadi ada 4 agent : planner, worker, tester, reviewer). Kalau tidak ada maka akan bekerja seperti biasa yaitu 3 agent seperti sekarang. ... Tapi ide ini layak dijadikan tiket."

Usulan pialang (belum diputuskan): kontrak tegas berlaku per tiket, bukan per proyek; bahkan di proyek Skeleto banyak tiket tanpa use case (tampilan, teks, dokumen). Maka setelan proyek hanya menyalakan kemampuan ini (bawaan mati), dan planner menandai per tiket, dengan alasan, tiket mana yang kontraknya cukup tegas untuk tester, seperti ia menentukan lajur. Sebelum membangun apa pun, jalankan percobaan murah yang diusulkan sesi kerjaan2-fa: satu use case berisiko, agen hanya diberi kontraknya, lalu hitung pertanyaan yang muncul dan bandingkan tesnya dengan kode yang sudah ada. Bangun hanya bila percobaan menunjukkan nilai.

Pemilik juga bertanya (2026-12-08): "kalau misal kita terapkan 4 agen sebagai aturan standard ... Apakah hal ini akan lebih memboroskan token? sepertinya sih iya ya?" Pemilik juga ingin cara kerja viewer tes langsung (tiket viewer tes) diterapkan pada tester. Percobaan sebaiknya mengukur token juga.

Pemilik (2026-12-08): "Mungkin penggunaan agent tester juga bisa menjadi bagian dari opsi tiket itu sendiri, jadi jika dirasa suatu test itu penting oleh foreman/planner, maka agent foreman/planner boleh menawarkan agent tester untuk terlibat didalamnya sebagaimana ... menawarkan light/standard/strict ... menurut saya sih tetap seperti sekarang tanpa ada fase tambahan diantara in_progress dan reviewer. Jadi agent tester ini sebenarnya bekerja paralel di fase in_progress." Dan: "ingat ya, agent tester itu hanya wacana, jangan kita langsung implementasikan." Catatan pialang: tester yang tidak boleh melihat kode butuh ruang kerja sendiri, terpisah dari worktree worker, dan tes serta kode bertemu baru saat keduanya selesai.

Catatan pialang (urutan, 2026-12-08): wacana; tidak masuk todo tanpa kata pemilik. Bila percobaan disetujui, sesudah 261208151201.

Permintaan dan Done when ditulis saat tiket ini menuju todo (keputusan pemilik untuk butir 2, 8 Desember 2026).

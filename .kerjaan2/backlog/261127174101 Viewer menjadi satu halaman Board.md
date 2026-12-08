---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: []
related: []
touches: []
created: 2026-11-27 17:41
---

## Background

Pemilik memakai viewer terutama lewat tab Board; tab Control room dan History dirasa tidak banyak gunanya. Sekarang tab bawaannya Control room (docs/blueprint.md §12: "Ruang kendali (halaman utama)", tiga tab per proyek). Keputusan pemilik di percakapan 27 November 2026 mengganti itu: Control room dan History dibuang, dan Board menjadi satu-satunya halaman proyek (Shipyard tetap).

Ada hal yang sekarang hanya tampil di Control room. Pemilik memilih intinya dipindah ke Board:
- daftar *Waiting for you* (pertanyaan, asumsi, cek manual, dan seterusnya dari `k2 inbox`);
- kartu planner, satu-satunya agen yang tidak terikat tiket.

Yang dibuang tanpa pengganti: kesehatan worktree (sudah ada `k2 doctor`), *Done today*, antrean di Control room (kolom todo sudah menunjukkannya), dan statistik History.

Ditunda oleh pemilik (percakapan 27 November 2026): Control room dan History tetap ada untuk sekarang. Board sebagai tampilan bawaan dipisah ke 261127180101, jadi bila tiket ini dikerjakan kelak, butir Done when pertama soal tab bawaan sudah terpenuhi di sana.

Catatan: cek manual 261113191201 M1 mengamati kartu planner di *Running now* Control room. Setelah tiket ini landed langkah-langkahnya tidak lagi berlaku dan perlu diganti atau di-void.

Catatan pialang (urutan, 2026-12-08): kelompok viewer (261127174101, 261208151201, 261208163701); bentuk viewer menunggu keputusan pemilik di agenda butir 4 dokumen definisi ulang (audit K10, K11).

## Request

Halaman proyek di viewer hanya Board. Control room dan History hilang. Di bilah atas Board ada lencana *Waiting for you* dengan jumlahnya, yang membuka panel berisi daftar itu, dan selama planner tercatat bekerja ada satu strip kecil di atas kolom (peran, model, lama, langkah terakhir).

## Done when

- [ ] Membuka `/p/<proyek>/` tanpa `?tab=` langsung menampilkan Board; tab Control room dan History tidak ada lagi, dan alamat lama dengan `?tab=control` atau `?tab=history` membuka Board tanpa galat.
- [ ] Bilah atas Board menampilkan lencana *Waiting for you* dengan jumlah butir yang sama dengan `k2 inbox`; mengekliknya membuka panel berisi butir-butir itu, dan butir yang terikat tiket membuka laci tiket itu.
- [ ] Selama papan mencatat planner bekerja, strip planner tampil di atas kolom dengan jam berjalan dan langkah terakhirnya, dan hilang saat planner selesai.
- [ ] Replay Board, laci tiket, filter, dan tautan Shipyard tetap bekerja seperti sebelumnya.
- [ ] Kode yang hanya dipakai Control room dan History dibuang dari `viewer/` beserta tesnya; data yang tidak lagi dibaca halaman mana pun tidak dihitung lagi di `snapshot.mjs`.
- [ ] docs/blueprint.md mendapat bagian baru yang mencatat keputusan ini (mengganti §12 soal tiga tab dan halaman utama), dan README menyesuaikan.

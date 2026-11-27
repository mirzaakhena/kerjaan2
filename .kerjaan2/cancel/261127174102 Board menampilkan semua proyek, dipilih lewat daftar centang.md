---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: [261127174101]
related: []
touches: []
created: 2026-11-27 17:41
---

## Background

`k2 view` sudah melayani semua papan di bawah satu folder, tetapi setiap halaman Board hanya menampilkan satu proyek; pindah proyek dilakukan lewat combobox di kanan atas. Pemilik ingin melihat semua proyek dalam satu kanban.

Keputusan pemilik (percakapan 27 November 2026):
- Kartu semua proyek dicampur dalam enam kolom yang sama, masing-masing dengan label kecil nama proyek berwarna. Di kolom todo kartu dikelompokkan per proyek, supaya urutan antrean tiap proyek tetap terbaca.
- Combobox proyek diganti tombol yang membuka dialog mengambang berisi daftar proyek dengan checkbox; yang dicentang ditampilkan.
- Bawaannya semua proyek tercentang. Yang disimpan adalah daftar proyek yang tidak dicentang, jadi proyek baru yang muncul di folder ikut tampil. Pilihan disimpan di alamat halaman (bisa di-bookmark), sesuai kaidah viewer bahwa alamat memuat apa yang terbuka.

Hal yang harus diperhatikan (bahan, bukan keputusan):
1. **ID tiket bisa sama di dua proyek.** ID adalah menit pembuatan plus nomor urut yang dipilih di bawah kunci per papan, jadi dua papan bisa membuat `261127174101` yang sama. Semua yang memegang tiket di halaman (kartu, laci, `?ticket=`, kunci di peta replay) harus memakai pasangan proyek + ID.
2. **Batas koneksi browser.** Sekarang halaman membuka satu EventSource untuk proyeknya. Bila Board gabungan membuka satu stream per proyek, batas HTTP/1.1 (sekitar 6 koneksi per origin) cepat habis dan permintaan lain menggantung. Perlu satu stream gabungan dari server untuk proyek yang dicentang.
3. **Satu proyek saja.** Bila hanya satu papan di folder, atau hanya satu yang dicentang, Board tampil seperti sekarang (label proyek boleh disembunyikan).
4. **Shipyard dan tautan lain** tetap per proyek; tiket lain (galangan) akan memakai daftar centang ini.
5. Server tetap hanya-baca, GET saja.

## Request

Board bisa menampilkan tiket dari semua proyek yang dicentang dalam satu kanban, dan pemilik memilih proyek lewat dialog berisi checkbox.

## Done when

- [ ] Dengan beberapa papan di bawah `--root`, Board menampilkan kartu dari semua papan dalam enam kolom; tiap kartu berlabel nama proyeknya, warna label tetap untuk proyek yang sama, dan kolom todo dikelompokkan per proyek menurut urutan antrean masing-masing.
- [ ] Tombol di kanan atas (pengganti combobox) membuka dialog mengambang berisi semua proyek dengan checkbox; mencentang atau menghilangkan centang langsung mengubah Board, dan pilihan itu ada di alamat halaman sehingga memuat ulang atau bookmark memberikan pilihan yang sama.
- [ ] Bawaannya semua proyek tercentang; papan baru yang dibuat dengan `k2 init` setelah halaman dibuka ikut tampil tanpa mengubah pilihan.
- [ ] Dua proyek yang punya tiket dengan ID yang sama ditampilkan sebagai dua kartu berbeda, dan masing-masing membuka laci tiket proyeknya sendiri.
- [ ] Dengan lebih dari enam proyek tercentang, halaman tetap mengikuti perubahan semua papan secara langsung, dan permintaan lain (laci tiket, dialog) tidak menggantung; dibuktikan dengan tes yang membuka banyak papan.
- [ ] Filter, pencarian, dan laci tiket bekerja di Board gabungan; replay yang ada tetap bekerja untuk Board satu proyek.
- [ ] docs/blueprint.md mendapat bagian baru untuk Board gabungan dan dialog pilih proyek, dan README menyesuaikan.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Decisions
- 2026-11-27 moved to cancel: Pemilik membatalkan Board gabungan semua proyek; pemilih proyek dibuat ulang sebagai daftar radio, satu proyek aktif

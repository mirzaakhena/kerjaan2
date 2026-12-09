---
type: task
priority: medium
lane: light
blocked_by: []
related: []
touches: []
created: 2026-12-09 10:16
---

## Background

Pemilik (9 Desember 2026), dengan tangkapan layar `/Users/mirza/Desktop/Screenshot 2026-12-09 at 10.14.05.png`:
"Buang saja jam yang berada di sebelah kanan atas".

Di kepala halaman papan, di kanan pemilih proyek, ada titik hijau (tanda
viewer tersambung ke papan) dan jam yang berdetak, misalnya `10:14:05`.

Saran mandor: titik tanda tersambung tetap ada, karena ia memberi tahu bila
halaman berhenti menerima kabar; yang dibuang hanya jamnya.

## Request

Jam di pojok kanan atas halaman papan tidak ditampilkan lagi. Tanda bahwa
halaman masih tersambung ke papan tetap ada.

## Done when

- [x] Kepala halaman papan tidak lagi menampilkan jam, di proyek mana pun.
- [x] Titik tanda tersambung tetap tampil dan tetap berubah saat sambungan putus atau pulih.
- [x] Hitungan waktu lain di halaman (lama agen di langkahnya, jam putar ulang) tetap berjalan.
- [x] Seluruh tes lulus.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Handoff
Jam dinding (span#clock) di kepala halaman papan dan kode yang mengisinya di tick() dibuang dari viewer/web/app.js. Titik tersambung (.dot blink/off) tetap. Hitungan lama agen ([data-clock]) dan jam putar ulang (#r-clock) tidak diubah. Satu tes baru di tests/viewer.test.mjs memeriksa sumbernya. Jangan menambah lagi elemen #clock di kepala.

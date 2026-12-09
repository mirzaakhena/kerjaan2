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

- [ ] Kepala halaman papan tidak lagi menampilkan jam, di proyek mana pun.
- [ ] Titik tanda tersambung tetap tampil dan tetap berubah saat sambungan putus atau pulih.
- [ ] Hitungan waktu lain di halaman (lama agen di langkahnya, jam putar ulang) tetap berjalan.
- [ ] Seluruh tes lulus.

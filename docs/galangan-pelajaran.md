# Pelajaran galangan

Pelajaran tentang galangan 3D (`viewer/web/space/`) dan mockup ruang pamer, dipindah dari `.kerjaan2/lessons.md` pada audit pelajaran 2026-12-08 (disetujui pemilik): masih benar, tetapi hanya berguna bagi tiket yang menyentuh galangan. Baca sebelum mengubah galangan.

- Galangan: model yang dipakai harus disebut sebagai string 'kit/nama' di world.js atau cast.js dan ada di viewer/web/space/kits; uji menolak selisih di kedua arah.
- Galangan: uji director memakai stagedYard dengan journal adegan; kejadian diumpankan lewat dir.update(board, trailOf([E(id, 'check', { n: 1 })])), dan settle() ikut menjalankan frame supaya lambung sampai.
- Halaman galangan bisa dijalankan tanpa layar: playwright Python dengan --use-angle=metal --enable-gpu memberi 60 bingkai per detik; swiftshader hanya 10 dan membuat adegan tampak tertinggal.
- Galangan: uji perahu rombongan memakai heldBoat(yard, log) di tests/viewer.test.mjs; mailIn/mailOut ditahan sampai boat.pass(), dan stations di stagedYard kini bernama (to.name).
- Galangan: orang yang berdiri di bawah atap gudang (stations.shelf) tertutup dari kamera awal; adegan yang harus terlihat pakai tempat di luar atap seperti stations.reading.
- Galangan: letak dok, jalan, dan lebar pulau dihitung yardOf di plan.js dan diuji lewat footprints; world.js hanya menggambar. Benda baru di dermaga harus masuk grup back, east, west, atau docks supaya ikut bergeser.
- Galangan: uji adegan review membaca 'drama' dari stagedYard (siapa berkata, bergerak, dan ke titik dok mana); tiket tanpa kejadian baru ditaruh pada pembacaan kedua, jadi uji memanggil dir.update dua kali sebelum memakainya.
- Ruang pamer: mockup yang butuh denah dok mengimpor yardOf dan footprints dari plan.js galangan; derek-plan.js bisa diuji di Node, dan mock.hold = t di derek.js menghentikan jam untuk memotret satu saat.
- Galangan: perahu pesanan dan lintasannya ada di plan.js (BOATS, boatOf, courseOf, PIER, BUOY); lambung baru ditambah di BOATS dan KIT, dan uji lintasan memeriksanya terhadap dermaga dan jalur luncur.
- Galangan: derek tiap dok ada di crane.js (murni); stagedYard({ cranes: true }) memberi derek asli, dan adegan yang menunggu derek butuh dir.frame berjalan selagi settle() menunggu; bentuk kapal asli: hullsBerthed() di uji.

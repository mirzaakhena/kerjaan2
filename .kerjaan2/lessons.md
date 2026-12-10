# Lessons

What earlier tickets learned about this project. Newest last; a lesson leaves only through the lessons audit.

- Perintah lewat k2 test -- dijalankan oleh shell: pola dengan | atau spasi harus dihindari (pakai --test-name-pattern berulang).
- SubagentStop bisa tiba sebelum PostToolUse alat Agent bila agen dijalankan di latar depan: hook yang mencatat 'sedang bekerja' harus memeriksa status 'completed' atau berhenti yang sudah terlihat.
- Scratchpad dipakai bersama worker lain: taruh berkas sementara di subfolder bernama tiket. k2 view dan k2 init bukan milik worker: halaman ?demo (galangan di /p/<nama>/space, sisanya di /assets) dilihat lewat server berkas statis kecil atas viewer/web.
- k2 test hanya menampilkan ekor keluaran: untuk membaca kegagalan pakai --test-reporter=tap --test-reporter-destination=<berkas di scratchpad>, dan beri --test-timeout supaya uji yang menunggu selamanya tidak menggantung.
- Viewer: perpindahan kolom yang ditulis core harus juga dikenali columnAfter di viewer/snapshot.mjs, kalau tidak replay tab Board memakai langkah 'untracked' di akhir.
- Viewer: bilah atas digambar ulang tiap kejadian live (renderTop); elemen terbuka di sana (seperti #pick-list) harus menyimpan dan memulihkan scrollTop-nya sendiri.
- Aturan CLAUDE.md (mis. batas kata teks agen) tidak boleh dikecualikan lewat asumsi; tanyakan pemilik, dan jangan tulis asumsi yang belum dilihat sebagai 'Keputusan pemilik' di blueprint.
- Penjaga peran membaca awalan hook dari baris perintah proses leluhur: tes yang meniru shell agen harus menjaga shell itu hidup (akhiri dengan '; exit $?'); env -i di mesin ini butuh HOME agar git jalan.
- Laporan berangka: hitung ulang setiap angka pada isi yang diserahkan (setelah main digabung), dan setiap angka harus punya label yang benar-benar dicetak skrip; angka tanpa label atau yang hanya dijumlahkan di kepala ditolak.
- Setelan yang harus ditanyakan ke pemilik didaftar di OWNER_SETTINGS (core/board.mjs); jawabannya ditandai lewat answered: di settings.yml
- Setelah integrasi, reviewer hanya dikirim bila worker mengubah di luar berkas yang bentrok (A4-2); tes yang ingin jalur reviewer integrasi harus menyentuh berkas lain atau commit non-merge.
- Tes yang membunuh proses anak lalu menjalankan k2 lewat spawnSync harus menunggu sebentar dulu (await setTimeout): proses zombi belum dipanen dan masih tampak hidup bagi kunci tes.
- Jangan jalankan k2 submit selagi k2 test tiket yang sama masih berjalan: keduanya memakai log progres yang sama, submit gagal ENOENT saat run pertama selesai; tunggu run pertama, submit memakai hasilnya.
- Tes yang memanggil hook session-start: cleanEnv mengarahkan K2_VIEWER_PORT ke port yang dipegang proses lain; tes yang butuh viewer sungguhan memberi port bebas sendiri dan membunuh pendengarnya (lsof) di finally.
- Teks bebas yang ditulis k2 ke dalam kontrak tiket (Background dsb.) ditolak bila ada baris diawali # atau <!--, seperti handoff: baris itu terbaca sebagai bagian atau penanda record dan memotong tiket.
- Tes yang menjalankan dua tiket bersamaan harus menulis pasangan dulu (pembantu together/alongside di tests/*.test.mjs): tanpa itu k2 start menolak tiket kedua.
- Sesi claude -p yang dijalankan dari shell worker mewarisi K2_ROLE lewat baris perintah leluhur: hook session-start plugin ditolak di sesi itu, jadi uji pemicu skill hanya mengukur deskripsi.
- Tes yang menjalankan node --test di dalam suite harus membuang NODE_TEST_CONTEXT dari env: tanpa itu keluarannya bukan TAP melainkan format untuk proses induk.
- Asumsi tentang apa yang pemilik lihat di halaman (kotak pengganti, keluaran mana jadi kotak) dicatat business, bukan technical; angka di halaman dibandingkan dalam satuan yang sama.
- Pilihan tampilan yang diingat per run (buka/lipat) harus dihapus juga saat run baru dimulai di halaman yang tidak melihat run sebelumnya berjalan; uji dengan membuka laci setelah run selesai lalu memulai run baru.
- Viewer tab Tests: pilihan buka/lipat dicatat saat ringkasannya diklik, bukan dibaca balik dari DOM di paintTests; membaca balik mengembalikan pilihan yang baru dihapus carry() ke jalan berikutnya.
- Saat membaca \n yang diketik sebagai teks, uji juga variannya terhadap perilaku baris baru sungguhan: \n\n (baris kosong) dan nomor tanpa spasi (2.B.) harus berakhir sama, dipecah bersih atau ditolak
- Mengganti aturan di cetak biru: cari setiap tempat aturan lama tercatat (grep kata kuncinya di seluruh docs/blueprint.md) dan coret semuanya, bukan hanya yang paling mudah ditemukan.
- Brief worker strict mode first ada di 1.499 dari 1.500 kata (tiket 261210101301): teks baru di blok always atau mode:first butuh pemangkasan setara; blok khusus satu mode (seperti langkah 1 di @@ mode:first) menghemat kata mode lain.
- k2 full-test dan tawaran tes penuh membaca judul commit merge k2 land (diawali nomor tiket) di garis induk pertama main: jangan ubah format judul itu tanpa menyesuaikan landingsBack di core/board.mjs

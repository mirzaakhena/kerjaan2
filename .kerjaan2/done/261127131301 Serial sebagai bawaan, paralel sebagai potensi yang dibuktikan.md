---
type: feature
priority: medium
lane: standard
labels: []
blocked_by: [261208102901]
related: []
touches: [core/cmd-board.mjs, core/cmd-work.mjs, core/ticket.mjs, roles/planner.md, skills/kerjaan2/SKILL.md, README.md, docs/blueprint.md, tests/k2.test.mjs]
created: 2026-11-27 13:13
---

## Background

Pemilik menjalankan kerjaan2 di repo nukitu (papan dengan `max_parallel: 2`) selama dua hari, dengan belasan tiket berjalan berdampingan. Pemilik menetapkan kaidah utama: **serial adalah bawaan, paralel adalah potensi.** Dua tiket hanya boleh berjalan bersamaan bila ada alasan yang jelas bahwa keduanya tidak saling mengganggu; tanpa alasan itu, tiket menunggu gilirannya.

Saat ini kebalikannya yang terjadi: `k2 next` menyuruh START tiket berikutnya selama masih ada ruang (`max_parallel`) dan `blocked_by` kosong. `touches` hanya saran untuk planner (docs/blueprint.md: "planner menjauhkan dua tiket yang perkiraannya bertumpuk berat, tetapi tidak melarangnya"), dan skill foreman tidak menyebut `touches` sama sekali.

Yang teramati di nukitu (bahan, bukan keputusan):

1. **Aturan eksklusif hidup di luar papan.** Nukitu punya aturan "hanya satu tiket yang mengubah `src/` atau `docs/CORE.md` sekaligus" (dari framework Skeleto). Aturan ini hanya ada di memori sesi foreman; `k2 next` tidak tahu dan bisa saja menyuruh START dua tiket Core.
2. **Tiket yang menyentuh aplikasi yang sama tetap dijalankan bersamaan.** Dua tiket mockup (penyesuaian aturan dan perapian tombol) berjalan bersamaan di dua aplikasi yang sama; tiket dokumen dan tiket mockup bentrok di satu berkas dokumen, sehingga tiket yang sudah PASSED harus kembali ke worker untuk INTEGRATE dan direview ulang.
3. **Berkas ledger bersama.** Hampir setiap tiket menulis ke berkas keputusan bersama (KEPUTUSAN.md, dokumen kombinasi, peta skenario). Dua tiket paralel memakai nomor keputusan yang sama (UA-22, BT-28, JD-15), dan worker kedua harus menomori ulang saat merge. Bentrok di sini lebih sering daripada di kode.
4. **`k2 quick` melewati planner.** Tiket cepat dari pemilik langsung masuk todo; pertimbangan paralel atau serial jatuh ke foreman tanpa panduan. Foreman nukitu menambah `blocked_by` sendiri karena kebetulan melihat berkasnya sama.
5. **Kunci tes bersama membuat paralel semu.** Dengan `parallel_tests: false`, worker dan reviewer menunggu kunci tes lebih dari 10 menit; sekali reviewer menyerah menunggu build. Keuntungan paralel berkurang, tetapi tidak terlihat di `k2 status`.
6. **Bukti tidak bentrok tidak dicatat.** Saat dua tiket dijalankan bersamaan, tidak ada catatan mengapa itu dianggap aman.

Catatan pialang (urutan, 2026-12-08): menunggu keputusan pemilik soal kerja paralel di agenda butir 4 dokumen definisi ulang (audit K1).

Keputusan pemilik (2026-12-08, agenda butir 4 dokumen definisi ulang, "A4-1"): paralel dipertahankan untuk memakai sumber daya mesin dan mempercepat pengembangan; dua tiket hanya berjalan bersamaan bila planner mencatat alasan bahwa keduanya tidak saling mengganggu; kunci tes dihapus per proyek begitu tes proyek itu terisolasi (`parallel_tests: true`, mis. dengan Docker dan `K2_SLOT`). Data yang mendasarinya (log 8 papan): porsi waktu tiket untuk menjalankan tes 1% (k2-akunting) sampai 23% (pencatat-keuangan); sisanya kerja agen, jadi paralel memang mempercepat bila tiketnya tidak saling mengganggu. Biaya paralel yang terukur datang dari kunci tes bersama (pesan menunggu kunci di 23% transkrip agen), penggabungan ulang (75 dari 665 tiket), dan berkas catatan bersama bernomor urut. Catatan pialang: berkas catatan bersama yang bernomor urut adalah sumber bentrok; aturan umum yang cukup adalah memakai penomoran yang tidak bisa bentrok (mis. berawalan nomor tiket); aturan penomoran khusus adalah urusan proyek.

## Request

Kerja paralel dipertahankan (keputusan pemilik A4-1, 8 Desember 2026), tetapi sebuah tiket hanya mulai di samping tiket lain yang sedang dikerjakan bila alasan bahwa keduanya tidak saling mengganggu tercatat di antrean: bagian `together:` di queue.yml berisi pasangan atau kelompok tiket, masing-masing dengan alasan satu kalimat (ide pemilik, jawaban Q1). Tanpa itu, tiket menunggu sampai tiket yang sedang dikerjakan masuk main. Aturan khusus proyek ditulis di CLAUDE.md proyek dan dibaca planner, tanpa setelan baru (Q2).

## Done when

- [x] queue.yml bisa memuat bagian `together:` berisi pasangan atau kelompok tiket, masing-masing dengan alasan satu kalimat; `k2 queue set` bisa menuliskannya, `k2 queue` dan `k2 status` menampilkannya, dan antrean lama tanpa bagian itu tetap terbaca tanpa galat.
- [x] Tanpa pasangan tercatat, `k2 next` tidak menyuruh START sebuah tiket selagi tiket lain sedang dikerjakan (tiket yang hanya menunggu pemilik tidak dihitung), walaupun `max_parallel` masih ada ruang; tiket mulai di samping tiket lain hanya bila setiap tiket yang sedang dikerjakan satu pasangan atau satu kelompok dengannya.
- [x] Saat tiket menunggu karena itu, `k2 next` mengatakannya dalam satu baris yang menyebut tiket yang ditunggu.
- [x] Saat sebuah tiket dimulai, alasan pasangan atau kelompoknya disalin ke catatan keputusan tiket itu, sehingga jejaknya tetap ada setelah tiket keluar dari antrean; pasangan tetap berlaku selama tiketnya belum masuk main.
- [x] `solo`, `blocked_by`, dan batas `max_parallel` tetap berlaku seperti sekarang; tiket `k2 quick` dan tiket lain tanpa pasangan berjalan satu per satu, kecuali pemilik lewat pialang menulis pasangan dengan cara yang sama.
- [x] Peran planner dan skill pialang menyatakan kaidah ini: planner menulis pasangan saat menyusun antrean, menilai juga tiket yang sedang dikerjakan, dan membaca aturan khusus proyek di CLAUDE.md proyek.
- [x] README dan docs/blueprint.md menjelaskan perubahan ini, termasuk makna baru `touches` dan `max_parallel`; teks aturan tetap dalam anggaran kata per pembaca. Seluruh tes lulus.

## Out of scope

Setelan path eksklusif atau berkas catatan bersama di papan, dan peringatan di `k2 quick`/`k2 new` (dibuang, jawaban Q2); antrean kunci tes (sudah diatur `parallel_tests`).

## Bahan brainstorming (lama, sebelum keputusan pemilik; yang bertentangan dengan Request dan Done when di atas tidak berlaku)

- **Bentuk "alasan paralel".** Field baru di tiket (misalnya `parallel_with: [id]` beserta alasan satu kalimat), keputusan planner yang direkam lewat `k2 decide`, atau tanda di `queue.yml`? Siapa yang boleh mengisinya: hanya planner, atau foreman juga untuk tiket `quick`?
- **`touches` sebagai bukti.** Apakah `touches` yang tidak bertumpuk (dan tidak menyentuh path eksklusif atau ledger) cukup sebagai alasan paralel otomatis? Bagaimana bila perkiraan `touches` salah: periksa ulang saat `k2 submit` dari diff sungguhan, dan tandai tiket yang ternyata menyentuh di luar perkiraannya?
- **Path eksklusif dan ledger.** Setelan seperti `exclusive_paths:` (satu tiket sekaligus per path) dan `ledger_paths:` (berkas yang ditulis banyak tiket, misalnya buku keputusan bernomor). Untuk ledger, apakah cukup serial, atau perlu cara lain (misalnya nomor dipesan saat `k2 start`)?
- **Makna `max_parallel`.** Tetap batas atas, tetapi bukan lagi target yang diisi; `k2 next` menjelaskan mengapa tiket berikutnya menunggu ("serial: menunggu 2611...", bukan diam).
- **Kunci tes.** Saat `parallel_tests: false`, apakah `k2 next` memperhitungkan antrean kunci tes sebelum menyarankan paralel, dan apakah `k2 status` menampilkan siapa menunggu kunci tes dan berapa lama?
- **Tiket `quick`.** Tetap melewati planner, tetapi bawaan serial berlaku; foreman hanya boleh memparalelkan dengan alasan tertulis.
- **Jalan keluar pemilik.** Perintah atau `--force` untuk pemilik yang memang ingin dua tiket berjalan bersamaan, tercatat di log.
- **Isolasi tes (misalnya Docker) sebagai urusan proyek.** Kunci tes ada karena tes di worktree berbeda bisa memakai port atau data yang sama. Proyek yang membungkus tesnya dalam isolasi sendiri di `test_command` (misalnya `docker compose -p k2-$K2_TICKET run --rm test`) bisa menyetel `parallel_tests: true`; setelan itu menjadi pernyataan proyek bahwa tesnya terisolasi. Worker dan reviewer tidak diberi akses `docker` langsung: siapa pun yang bisa memanggil `docker run -v /:/host` lolos dari guard peran, dan run di luar `k2 test` tidak tercatat di log, viewer, maupun fingerprint `k2 submit`. Batasnya: CPU dan RAM tetap dipakai bersama (di macOS, Docker berjalan di satu VM), jadi antrean bisa berubah menjadi perlambatan dan tes yang flaky; daemon Docker juga sumber daya bersama (`container_name` yang ditulis tetap, tag image, nama network, nama project bawaan dari nama folder), jadi penamaan dengan `K2_SLOT`/`K2_TICKET` tetap perlu. Pertanyaan terbuka: apakah waktu menunggu kunci tes dicatat di log terpisah dari lama tesnya (sekarang hanya lama tes yang tercatat, jadi 10 menit di nukitu belum terurai), dan apakah `k2 land`/`k2 doctor` perlu cara membersihkan sisa isolasi seperti container, volume, dan port yang masih terpakai.
- **Kaitan dengan backlog yang ada.** 261113211001 ("k2 next menyebut agen berakhir padahal ia menunggu ujinya sendiri") muncul berulang di nukitu justru karena antrean kunci tes saat paralel; serial bawaan akan mengurangi kejadiannya.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Bentuk alasan paralel yang dicatat planner? Contoh: tiket papan coba-coba dan tiket viewer menyala sendiri boleh bersamaan karena kodenya terpisah. A: per pasangan: 'boleh bersamaan dengan tiket X dan Y, karena ...'; tiket hanya mulai di samping tiket yang disebut, tiket cepat dari Anda tak pernah ikut tanpa dinilai. B: per tiket: 'boleh di samping tiket lain, karena ...'; lebih ringkas, tetapi berlaku juga di samping tiket yang belum pernah dinilai. Rekomendasi A: keputusan Anda menyebut 'keduanya tidak saling mengganggu', dan hanya per pasangan yang menjamin tiap pasangan pernah dinilai.
  → Per pasangan, ditulis di queue.yml (mis. bagian 'together:' berisi pasangan/kelompok tiket dengan alasan satu kalimat); pembaca dan penulis queue.yml diubah seperlunya; alasan disalin ke catatan keputusan tiket saat tiket dimulai supaya jejaknya tetap ada setelah keluar dari antrean. (Ide pemilik.) (owner, 2026-12-08)
- Q2 [answered] Permintaan lama tiket ini juga meminta (1) setelan aturan khusus proyek ('folder src/ hanya satu tiket sekaligus', asal: nukitu) yang dijaga k2 next, dan (2) peringatan di k2 quick/new bila tiket baru menyentuh berkas tiket yang sedang berjalan. A: keduanya dibuang; aturan seperti itu ditulis di CLAUDE.md proyek dan dibaca planner saat menilai; tanpa setelan baru. B: setelan aturan khusus tetap, peringatan dibuang; k2 next menjaga walau planner keliru. C: keduanya tetap; tiket lebih besar. Rekomendasi A: dengan serial sebagai bawaan, tabrakan hanya mungkin pada pasangan yang planner nyatakan aman.
  → A — keduanya dibuang; aturan khusus proyek ditulis di CLAUDE.md proyek dan dibaca planner. (owner, 2026-12-08)

## Decisions
- Lane standard: mengubah kapan k2 next menyuruh START; tidak menyentuh data tersimpan.
- Berjalan satu per satu dengan tiket teks aturan lain lewat blocked_by: hampir semuanya mengubah skill pialang, yang saat perencanaan tinggal 179 kata dari 2.500 (2.321 terpakai); dua tiket yang berjalan bersamaan masing-masing akan mengira ruang itu miliknya. Rantai: 261208135601, 261208132801, 261208140601, 261208155401, 261208093001, 261208102901, 261127131301, 261208162001. Menunggu 261208102901: alasan paralel dicatat planner, dan format laporan planner yang memuatnya ditetapkan di sana. Perubahannya baru berlaku bagi antrean ini setelah rilis dan /plugin update.
- WAIT karena tidak berpasangan hanya dicetak untuk tiket pertama agar todo panjang tidak membanjiri; tiket di belakang yang berpasangan tetap boleh mulai, tiket berjeda yang menunggu menghentikan pencarian.

## Handoff
k2 next dan k2 start kini serial bawaan: tiket mulai di samping tiket yang sedang dikerjakan (tidak termasuk yang hanya menunggu pemilik) hanya bila bagian together: di queue.yml memasangkannya dengan setiap tiket itu. queue set --together mengganti bagian itu (none mengosongkan), tanpa opsi bagian dipertahankan. Alasan disalin ke Decisions saat start; land/move ke backlog/cancel mengeluarkan tiket dari pasangan; doctor melaporkan pasangan basi. Tes yang menjalankan dua tiket bersamaan wajib memanggil pembantu together/alongside. Jangan ubah readQueue tanpa menjaga pembacaan per bagian: baris together juga diawali '- <id>'. Anggaran teks planner tepat 1500 kata.

## Review
- 2026-12-09 standard, round 1, at d83c553: passed.
  1: tes 'together in queue.yml' lulus di salinan (tulis lewat queue set, tampil di queue/status, queue.yml lama terbaca 'Together: none', penolakan satu tiket dan --together none); uji manual di repo coba: queue set --together menulis bagian together:, status menampilkannya
  2: tes 'serial by default' lulus (max_parallel 4 tetap hanya satu START, tiket menunggu pemilik tidak dihitung, tiket lolos belum di main dihitung, kelompok harus mencakup setiap tiket berjalan); kode nextActions/start memakai apartFrom terhadap occupying
  3: tes 'serial by default' memastikan satu baris WAIT yang menyebut tiket yang ditunggu, hanya satu walau beberapa menunggu
  4: tes 'a pair outlives the queue' lulus; uji manual: start menyalin 'may run beside ... (together in queue.yml): tiga berkas berbeda' ke Decisions; land dan move ke backlog/cancel mengeluarkan tiket dari pasangan, move ke todo/review mempertahankan
  5: tes max_parallel, solo, readiness/blocked_by, 'tickets that only wait for the owner', 'quick makes a ticket' dan 'a quick ticket waits its turn' lulus; uji manual: kelompok bertiga dengan max_parallel 2 tetap ditolak 'max_parallel is 2'
  6: dibaca: roles/planner.md (serial bawaan, --together, menilai tiket berjalan, CLAUDE.md proyek) dan SKILL.md (tiket termasuk quick satu per satu kecuali dipasangkan planner/pemilik)
  7: dibaca: README 'One at a time by default' dan bagian baru blueprint (makna touches dan max_parallel, dua baris lama ditandai diganti); tes anggaran kata lulus (SKILL 2277->2271, planner 1301->1304 kata); seluruh tes lulus pada fingerprint 1da1e33c6c menurut brief
  note: --together mengganti seluruh bagian; teks pialang/planner tidak menyebut pasangan lama harus ditulis ulang (gagal aman, jadi tidak memblok) -> F1. SKILL.md memangkas kalimat deskriptif (k2 help, isi LAND) demi anggaran; bukan aturan.

## Follow-ups
- F1 [open] k2 queue set --together mengganti seluruh bagian together: di queue.yml. SKILL.md menyuruh pialang memasangkan tiket quick lewat 'k2 queue set <order> --together', dan roles/planner.md ronde kedua menulis --together, tetapi keduanya tidak menyebut bahwa pasangan yang sudah ada harus ditulis ulang; bila tidak, pasangan itu hilang diam-diam (keluaran hanya 'queue set: N tickets, 1 together'). Akibatnya aman (kembali serial), tetapi paralel yang sudah dinilai hilang tanpa peringatan. Pilihan: opsi menambah satu pasangan, atau queue set menyebut pasangan yang dibuang.

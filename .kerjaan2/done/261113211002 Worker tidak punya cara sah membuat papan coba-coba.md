---
type: bug
priority: medium
lane: strict
labels: []
blocked_by: []
related: []
touches: [core/roles.mjs, core/cli.mjs, roles/worker.md, roles/reviewer.md, tests/k2.test.mjs]
created: 2026-11-13 21:10
---

## Background

Penjaga peran menolak perintah milik mandor dan pemilik (`k2 init`, `k2 new`,
dan lainnya) bila dijalankan dari dalam agen. Itu benar untuk papan yang
sedang dikerjakan. Tetapi di repo ini pekerjaannya adalah kerjaan2 sendiri:
untuk melihat hasil kerjanya berjalan (misalnya viewer dengan kejadian
sungguhan), worker dan reviewer perlu papan coba-coba di folder sementara yang
mereka gerakkan dengan `k2` dari worktree-nya. Penjaga peran menolak itu juga,
karena ia tidak membedakan papan coba-coba dari papan yang sebenarnya.

Pada 2026-11-13, di papan repo ini: worker 261113190701 dan 261113190702
masing-masing mengosongkan penanda perannya untuk membuat dan menggerakkan
papan coba-coba di folder sementara (keduanya melaporkannya sendiri); worker
261113190707 ditolak dan memilih tidak mengakalinya, sehingga hanya melihat
mode demo. Uji otomatis repo ini mengosongkan penanda yang sama. Tidak ada
yang tersentuh di luar folder sementara, tetapi jalan keluarnya sekarang
adalah mematikan penjaga dengan tangan, dan tiap agen memutuskannya sendiri.

Hal yang berdekatan, dari hari yang sama: semua agen satu sesi memakai folder
sementara yang sama, dan berkas bantu mereka saling menimpa (worker
261113190706 menimpa server statis milik worker 261113190705; berkas catatan
worker 261113190706 ditimpa agen lain). `k2 view` juga ditolak untuk worker,
sehingga mereka menonton halaman lewat server berkas statis buatan sendiri.

## How to reproduce

1. Di sesi dengan plugin kerjaan2, mulai sebuah tiket dan kirim worker-nya
2. Dari dalam worker itu, buat repo git baru di folder sementara dan jalankan `k2 init` di sana

Papan menolak: perintah itu bukan milik worker, walaupun repo itu bukan papan
yang sedang dikerjakan.

## Request

Agen yang mengerjakan kerjaan2 punya cara yang sah dan tertulis untuk membuat
dan menggerakkan papan coba-coba di folder sementara, tanpa mematikan penjaga
peran dengan tangan, dan tanpa melonggarkan penjaga untuk papan yang
sebenarnya.

## Done when

- [x] Dari dalam worker atau reviewer, papan coba-coba di folder sementara bisa dibuat dan digerakkan (tiket baru, mulai, serahkan, vonis, mendarat) dengan cara yang tertulis di brief-nya.
- [x] Dari dalam agen yang sama, perintah milik mandor atau pemilik terhadap papan yang sebenarnya tetap ditolak seperti sekarang.
- [x] Cara itu tidak bisa dipakai untuk menggerakkan papan yang sebenarnya, juga bukan papan repo lain di mesin yang sama: hanya papan di folder sementara sistem yang bukan papan yang sedang dikerjakan agen itu (Q1).
- [x] Dari dalam worker atau reviewer, `k2 view` bisa dijalankan untuk papan coba-coba di folder sementara (port bebas), tidak untuk papan yang sebenarnya; brief menyuruh menghentikannya sebelum melapor (Q2).
- [x] Brief worker dan reviewer menyebut cara itu, dan tidak lagi ada alasan mengosongkan penanda peran dengan tangan; teksnya tetap dalam anggaran kata.
- [x] Ada uji otomatis untuk empat baris pertama, dan uji itu gagal bila perbaikannya dibatalkan.

## Out of scope

Mengubah apa yang boleh dijalankan tiap peran terhadap papan yang sebenarnya.

Folder sementara yang dipakai bersama semua agen satu sesi (berkas bantu yang saling menimpa) sudah ditangani lewat pelajaran papan; tidak termasuk tiket ini.

<!-- k2:record — written by k2 only; do not edit by hand -->

## Questions
- Q1 [answered] Papan mana yang boleh digerakkan agen dengan perintah pialang (init, new, start, land)? A: hanya papan di folder sementara sistem (/tmp atau folder sementara macOS) yang bukan papan yang sedang ia kerjakan; papan nyata mana pun di mesin, termasuk k2-akunting, tetap dijaga. B: papan mana pun selain papan yang sedang ia kerjakan; lebih longgar, tetapi agen bisa menggerakkan papan k2-akunting atau nukitu, melanggar butir 3 tiket ini. Rekomendasi A: satu-satunya yang memenuhi butir 3, dan semua contoh nyata di tiket memakai folder sementara.
  → A — hanya papan coba-coba di folder sementara sistem yang bukan papan yang sedang dikerjakan; papan nyata tetap dijaga. (owner, 2026-12-08)
- Q2 [answered] Worker yang mengubah viewer ingin melihat halaman viewer untuk papan coba-coba, tetapi k2 view juga ditolak bagi agen (13 November mereka menulis server statis sendiri). Done when tidak menyebut viewer. A: tiket ini juga membolehkan k2 view dari agen, hanya untuk papan coba-coba di folder sementara, dengan port bebas, dan agen menghentikannya sebelum melapor; satu butir Done when bertambah. B: viewer tidak termasuk; worker tetap memakai mode demo atau server statis sendiri. Rekomendasi A: viewer hanya membaca, dan latar belakang tiket menyebutnya sebagai masalah yang sama.
  → A — k2 view diizinkan untuk agen hanya pada papan coba-coba di folder sementara, port bebas, dimatikan sebelum melapor; satu butir Done when bertambah. (owner, 2026-12-08)

## Decisions
- Lane strict: mengubah penjaga peran, yaitu izin agen; setiap penjaga harus terbukti bisa merah.
- Paralel: boleh berjalan di samping rantai teks aturan dan 261208180001. Kodenya di penjaga peran (core/roles.mjs, core/cli.mjs) yang tidak disentuh tiket lain di antrean; teksnya satu dua kalimat di peran worker dan reviewer, yang masih punya ruang sekitar 270 dan 300 kata.
- Red-proof: syarat folder sementara sistem, syarat bukan papan sendiri (sama/di dalam/berisi), K2_HOME wajib, realpath untuk tautan, TMPDIR tidak dipercaya, hanya worker dan reviewer, papan yang dinamai awalan shell dihitung papan sendiri; all red
- Papan coba-coba dikenali otomatis oleh k2, bukan lewat bendera atau perintah baru: papan di folder sementara sistem (/tmp, /var/tmp, folder sementara pengguna macOS dari getconf, bukan TMPDIR) yang bukan papan agen itu (K2_HOME atau papan yang dinamai awalan shell) dibebaskan dari peran. Tanpa K2_HOME papan sendiri tidak bisa ditentukan, jadi tetap dijaga: itu juga yang menjaga uji repo ini yang meniru agen tanpa K2_HOME. k2 view hanya bebas bila --root diberikan.

## Handoff
Penjaga peran (core/cli.mjs) kini membebaskan worker dan reviewer dari perannya untuk papan coba-coba: repo di folder sementara sistem (isScratch di core/roles.mjs) yang bukan, tidak berisi, dan tidak berada di dalam papan agen itu (K2_HOME dan papan yang dinamai awalan shell hook). Untuk init yang dinilai repo git tempat perintah dijalankan; untuk k2 view, folder --root (tanpa --root tetap ditolak). Planner tidak dibebaskan. Yang tidak boleh rusak: folder sementara dihitung dari realpath dan tidak pernah dari TMPDIR; tanpa K2_HOME semuanya tetap dijaga (uji lama meniru agen hanya dengan K2_ROLE di papan /tmp). Brief worker dan reviewer menyebut caranya.

## Review
- 2026-12-09 strict, round 1, at 8f3470e: passed.
  1: dijalankan sungguhan sebagai reviewer (K2_ROLE dari hook) dengan bin/k2 worktree: git init, init, new, start, check, handoff, submit, agent, verdict, land di papan /tmp; semua lolos, berkas mendarat. Cara tertulis di roles/worker.md dan roles/reviewer.md.
  2: dari shell yang sama, k2 start 999999999999 di kerjaan2 dan k2-akunting kode 6 'not the reviewer's to run'; uji 'makes and drives a scratch board' memeriksa new/start/land/init di papan sendiri kode 6, status tetap todo.
  3: mutasi di salinan, semua merah: hapus syarat folder sementara, papan sendiri dibebaskan, hapus 'mark ? root', hapus syarat K2_HOME, TMPDIR dipercaya, realpath diganti path.resolve, planner ikut dibebaskan.
  4: k2 view --root <folder /tmp> --port 0 sebagai reviewer: /api/p/try/state 200, lalu dihentikan; k2 view --root /Users/mirza/Workspace ditolak kode 6. Brief menyuruh menghentikannya sebelum melapor.
  5: brief worker dan reviewer menyebut /tmp/k2-try-{id}, view, dan 'never empty K2_ROLE'; tiga uji anggaran kata hijau.
  6: empat uji baru hijau (dengan folder luar ditambal, lihat F1); semua mutasi di butir 3 membuat sedikitnya satu uji merah.
  note: dua uji baru merah bila dijalankan dari salinan di /tmp karena folder 'di luar folder sementara' diambil dari letak kode sumber (F1). Uji lengkap tidak diulang (lolos di cf979ba578).
  note: brief menyuruh memakai {k2} (plugin terpasang) untuk papan coba-coba; untuk melihat kode baru perlu bin/k2 dari worktree.
- 2026-12-09 conflict resolution, at cfe608d: passed.
  Konflik hanya di tests/k2.test.mjs: kedua sisi menambah uji di akhir berkas (papan coba-coba; viewer menyala sendiri 261208180001), hasilnya memuat keduanya utuh. git diff 6c5c789 HEAD sama dengan diff tiket sebelum gabung (hanya satu baris kosong pindah): main terbawa utuh, tak ada yang hilang atau bertambah.

## Follow-ups
- F1 [open] Dua uji baru 261113211002 (k2.test.mjs 'only a board in the system temporary folder...' dan viewer.test.mjs 'a worker or reviewer may view a scratch board...') memakai folder kode sumber (path.dirname(path.dirname(K2))) sebagai contoh folder di luar folder sementara. Dijalankan dari salinan di /tmp (seperti /tmp/k2-review-<id> yang disuruh brief reviewer), folder itu ada di folder sementara, isScratch memberi true dan kedua uji merah walau kodenya benar; uji viewer juga menunggu 60 detik. Perbaikan: pakai folder tetap di luar folder sementara, mis. os.homedir().

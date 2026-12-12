# KARTU GATE — best-roguelike-deckbuilder-game-20261212-1600

Rank key:      judge pairwise win-rate (Bradley-Terry; tiap pasangan 2 panggilan, dua urutan slot, margin 1–5; judge z-ai/glm-5.3-flash reasoning high via superbot). Judge melihat SATU contact sheet 3–4 screenshot (cover 768x480 di atas, sisanya lebih kecil di bawah) + outline source (path, ukuran, deklarasi awal, cap 1.536 token) — screenshot memikul sebagian besar judge view. Blind rounds 12 Des 22:00Z / 13 Des 04:00Z / 10:00Z / 16:00Z (final = deadline); final heat top-200 dev board + unranked, 3 Swiss + playoff top-40; tempat 1–40 playoff, 41–50 final rate.
Gate:          (a) scorer Valid=1 — game_files (≤993 entri, ≤48 MiB, index.html ≤1 MiB), references (tidak ada di luar game/, tanpa network), screenshots (3–4 PNG/JPEG, ≤262.144 B, sisi panjang ≤1280, sisi pendek ≥480), dossier_matches (dossier.json byte-identical buildDossier, ≤1,5 MiB) semua lolos; js_parses hanya ditampilkan. (b) lolos cut top-200 final heat (tidak terukur lokal, tergantung judge). (c) screenshot terbukti memenuhi kriteria judge 1 (deck, hand, energy counter, enemies with intents, map of rooms that ends a run) di cover shot saja, dan kuat di kriteria 2–5 menurut self-judge. Proxy lokal: kit check lolos (kecuali transcripts_present = langkah submitter) + main.ts 2x byte-identical + play-test live headless Firefox bersih (keyboard/mouse nyata, 0 console error, request hanya localhost) + self-review screenshot vs 5 kriteria.
Tempat berbayar: 50 (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2, 15–50 $1; total $100)
Grade lokal:   BELUM — diisi sesudah build, sebelum lapor.
Margin vs gate: BELUM.
Teknik:        D (judge-format, metric-first-win §3): baca rubrik judge resmi, generate ≥5 konsep BERBEDA, self-judge vs 5 kriteria, pilih 1. Hindari tema ember/lantern yang jenuh di field dan klon fantasi menara generik.
Fee:           $0 (entry_fee null, terverifikasi detail+requirements; kuota 6/6 tersisa saat radar cek). Keputusan modal: bebas — tidak ada modal, aturan 99,99% tidak terpicu.
Keputusan submit: BELUM — diisi sesudah build. Builder TIDAK submit (submit butuh Gas user).

## Teknik D — 6 konsep, self-judge vs 5 kriteria resmi
Kriteria: 1=complete deckbuilder in shots (deck, hand, energy counter, enemies with intents, map of rooms that ends a run) · 2=fun/depth (cards combine into plans, enemy intents make you plan, runs differ by draw) · 3=feel/polish (cards snap, damage numbers land, turn ends when you mean it) · 4=look/originality (cards legible at a glance, intents readable before the hit, map shows road ahead, original) · 5=structure (source split, one job each, named for what they do)

| # | Konsep | C1 | C2 | C3 | C4 | C5 | Verdict |
|---|--------|----|----|----|----|----|---------|
| A | DEAD LETTER ORBIT — kurir pos terakhir rute orbit mati mengantar Surat Terakhir: kartu = surat/paket berprangko (airmail cream + strip merah/biru di navy antariksa), energy = POSTAGE, block = Padding, musuh = bot bea cukai/penyortir liar dengan intent terstempel, map = bagan rute stasiun berakhir di Dead Letter Office (boss). Sinergi: tempel Stamp stack lalu Cancel meledakkannya; Padding→Heavy Parcel; Sorting draw/discard | 5 | 5 | 5 | 5 | 5 | **PICK** — kartu terbaca instan sebagai surat berprangko di 768px, palet cream/merah/biru/navy beda sendiri dari klon fantasi+ember; semua elemen C1 satu frame (hand kipas, POSTAGE besar, intent terstempel, strip rute mini + map penuh); C2 = kosakata rubrik (Stamp→Cancel plan, intent bikin rencana, draft mengubah run) |
| B | Ember Spire — pendaki menara bara, kartu api | 5 | 4 | 4 | 1 | 5 | Tema ember jenuh di field + klon menara generik; C4 mati |
| C | Lantern Deep — penyelam lentera, fog | 4 | 4 | 3 | 2 | 5 | Lantern jenuh; gelap di contact sheet, kartu tenggelam |
| D | Hothouse — botanis, kartu benih vs hama | 4 | 4 | 4 | 4 | 5 | Segar, tapi hijau-di-hijau; intent hama kurang terbaca; kartu benih mirip kartu generik |
| E | Blue Note Brigade — band jazz, tempo=energy | 4 | 5 | 4 | 4 | 5 | Ritme combo kuat, tapi musuh/intent jazz abstrak di screenshot; C1 risiko |
| F | Lowtide Ledger — pemulung bangkai kapal, kartu alat vs kepiting | 5 | 4 | 4 | 3 | 5 | Teal/coral lumayan beda, tapi tema laut/reef sudah muncul di field game lain; kartu alat kurang ikonik dari surat |

PICK: A — DEAD LETTER ORBIT. Nama/art sendiri (postie, Parcel Pup drone, bot bea cukai, Dead Letter Office; art canvas sendiri, bukan copy game komersial). Run: map rute bercabang 9 lantai (combat/elite/shop/rest/event) → boss The Dead Letter Office; draft 1-dari-3 sesudah combat, shop pakai stamps, rest repair/upgrade, keepsakes. Cover staged mid-combat: hand kipas 5 kartu, POSTAGE 2/3 besar, 2 musuh intent terstempel + Stamp stack, deck/discard pile berlabel, strip rute mini di kanan berakhir node FINAL.

## Verifikasi
- BELUM — diisi sesudah build + playtest + screenshots + kit check.

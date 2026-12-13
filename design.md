# Design System — Peta Pekon Sukamulya (WebGIS)

> Redesign untuk `petasukamulya.vercel.app`. Arah: instrumen pemetaan/survei yang presisi — bukan dashboard AI generik. Monokrom, panel kaca semi-transparan, mendukung dark & light mode.

---

## 0. Konteks & Prinsip

Ini bukan landing page marketing — ini alat kerja: peta penuh layar dengan panel kontrol (legenda, filter, layer, pencarian) mengambang di atasnya. Redesign difokuskan pada **chrome UI di sekitar peta**, bukan pada peta itu sendiri.

Prinsip yang dipegang:
- Peta selalu jadi elemen utama. Panel adalah "instrumen", bukan dekorasi — harus terasa seperti alat ukur/survei, tenang, presisi.
- Warna RT (RT 1–12) di legenda adalah **data encoding**, bukan brand accent — tetap dipertahankan sebagai warna berbeda-beda, tidak dipaksa mono. Yang di-mono-kan adalah *chrome* (panel, tombol, teks, border), bukan data spasial itu sendiri.
- Tidak ada hijau emerald, tidak ada gradient mencolok, tidak ada bayangan warna-warni khas "AI generated UI".

---

## 1. Palet Warna (Token)

Semua warna didefinisikan sebagai CSS variable, dua tema: `[data-theme="dark"]` dan `[data-theme="light"]`.

### Dark mode
| Token | Nilai | Fungsi |
|---|---|---|
| `--bg` | `#0A0A0B` | Latar di belakang peta (letterbox area) |
| `--surface` | `rgba(255,255,255,0.06)` | Panel kaca (dengan backdrop-blur) |
| `--surface-strong` | `rgba(255,255,255,0.10)` | Panel aktif/hover |
| `--border` | `rgba(255,255,255,0.12)` | Hairline border panel |
| `--border-strong` | `rgba(255,255,255,0.22)` | Border elemen fokus/aktif |
| `--text-primary` | `#F2F2F0` | Teks utama |
| `--text-secondary` | `rgba(242,242,240,0.58)` | Label, caption, teks sekunder |
| `--text-tertiary` | `rgba(242,242,240,0.34)` | Placeholder, disabled |
| `--accent` | `#F2F2F0` | Satu-satunya "accent" — putih tulang, dipakai untuk state aktif |

### Light mode
| Token | Nilai | Fungsi |
|---|---|---|
| `--bg` | `#EFEFEC` | Latar di belakang peta |
| `--surface` | `rgba(10,10,11,0.045)` | Panel kaca |
| `--surface-strong` | `rgba(10,10,11,0.08)` | Panel aktif/hover |
| `--border` | `rgba(10,10,11,0.10)` | Hairline border |
| `--border-strong` | `rgba(10,10,11,0.28)` | Border fokus/aktif |
| `--text-primary` | `#111110` | Teks utama |
| `--text-secondary` | `rgba(17,17,16,0.58)` | Label, caption |
| `--text-tertiary` | `rgba(17,17,16,0.34)` | Placeholder, disabled |
| `--accent` | `#111110` | State aktif |

Catatan: **tidak memakai hitam/putih murni** untuk background utama (`#0A0A0B` / `#EFEFEC`, bukan `#000`/`#FFF`) supaya panel kaca semi-transparan punya sesuatu untuk "dilihat tembus" — kontras tetap lembut, tidak sterile.

### Warna RT (data, tetap berwarna — desaturasi 10% dari palet asli agar tak bentrok dengan chrome mono)
Dipertahankan sebagai siklus 12 warna kategorikal (mis. dari skala `Set3`/`Paired` yang sudah didesaturasi), ditampilkan hanya di titik data (garis batas RT, dot legenda) — tidak pernah dipakai di tombol atau chrome UI.

---

## 2. Tipografi

Dua peran huruf, dipilih agar terasa seperti instrumen ukur, bukan startup SaaS:

- **UI / Display — "General Sans"** (fallback: `Inter Tight`, sans-serif): dipakai untuk judul panel, label tombol, nama tempat. Tegas, geometris, tidak playful.
- **Data / Utility — "IBM Plex Mono"** (fallback: `ui-monospace`, monospace): dipakai untuk koordinat, kode RT, jumlah layer, jarak, timestamp. Font mono di sini bukan gimmick — ia menandai "ini data terukur", konsisten dengan identitas alat survei/GIS.

Skala tipe (mobile → desktop sama, disesuaikan via clamp):
```
Panel title      : 13px / 600 / letter-spacing 0.02em / UPPERCASE tipis (UI face)
Body / list item : 14px / 450 (UI face)
Caption / label  : 11px / 500 / letter-spacing 0.04em / uppercase (UI face)
Data readout     : 12px / 400 (Mono face) — mis. koordinat kursor, jumlah titik
```

---

## 3. Layout

Peta full-bleed sebagai canvas dasar. Panel-panel mengambang (floating), tidak ada sidebar solid yang memakan lebar layar penuh — supaya peta tetap dominan.

```
┌─────────────────────────────────────────────────────────┐
│ [Logo] Pekon Sukamulya · WebGIS      [Cari...]  [☀/🌙]  │ ← top bar, glass, tipis
├───────────┬─────────────────────────────────────┬───────┤
│ Layer     │                                     │ Legend│
│ ▸ Batas   │                                     │ (col- │
│ ▸ Fasilit │              PETA                   │ lapse │
│ ▸ Filter  │                                     │ -ible)│
│   chips   │                                     │       │
│           │                                     │       │
├───────────┴─────────────────────────────────────┴───────┤
│ 12.34567, 105.6789   ·   15/10 titik ditampilkan   [Basemap: Street ▾] │ ← status bar mono
└─────────────────────────────────────────────────────────┘
```

- **Top bar**: tinggi ~56px, `--surface` + `backdrop-filter: blur(16px)`, border-bottom `1px solid var(--border)`. Berisi logo kecil, nama pekon, search bar ringkas, toggle dark/light di kanan.
- **Panel kiri (Layer & Filter)**: lebar ~280px, melayang dengan jarak 16px dari tepi, radius 14px, bisa di-collapse jadi ikon saja di mobile.
- **Panel kanan (Legenda)**: melayang, default collapsed (klik untuk expand), supaya tidak menutupi peta di layar kecil.
- **Status bar bawah**: strip tipis (36px) — bar mono ini yang jadi elemen signature (lihat §5).
- Semua panel: `background: var(--surface); backdrop-filter: blur(16px) saturate(140%); border: 1px solid var(--border); border-radius: 14px; box-shadow: 0 8px 24px rgba(0,0,0,0.18)` (shadow lebih halus di light mode).

Radius dipilih 14px — cukup lunak untuk terasa modern, tidak dibulatkan penuh (pill) supaya tetap terasa presisi/teknis, bukan playful.

---

## 4. Komponen

**Tombol filter kategori (chip)**
- Default: `background: var(--surface); border: 1px solid var(--border); color: var(--text-secondary)`
- Aktif: `background: var(--accent); color: var(--bg); border-color: var(--accent)` — inversi penuh, bukan tambah warna baru.
- Radius 8px (bukan pill), padding 6px 12px, font UI 12px/500.

**Search bar**
- `background: var(--surface); border: 1px solid var(--border)`, ikon kaca lup tipis (stroke 1.5px), placeholder pakai `--text-tertiary`.
- Fokus: border → `--border-strong`, tanpa glow warna.

**Toggle dark/light**
- Bentuk switch minimal (bukan ikon matahari/bulan besar bergaya emoji) — dua state garis dengan indikator geser, label mono kecil "DARK"/"LIGHT" di sisi.

**Layer checkbox list**
- Checkbox custom persegi (bukan bulat), 16px, border 1px `--border`, saat checked → isi `--accent` dengan check mark tipis.

**Legenda**
- List dengan dot warna RT (data color, lihat §1) + label mono untuk kode RT, teks UI untuk nama.

**Basemap switch**
- Segmented control 2 opsi (Street / Bing Aerial), style sama seperti chip filter, satu grup dengan border luar tipis membungkus keduanya.

---

## 5. Signature Element

**Status bar koordinat live** di bagian bawah layar: menampilkan koordinat lat/lng mengikuti posisi kursor di peta secara real-time, dalam font mono, bersebelahan dengan jumlah titik yang sedang ditampilkan (`15/10`) dan basemap aktif.

Ini elemen yang membedakan desain ini dari dashboard generik: alih-alih status bar dekoratif, ia benar-benar berfungsi sebagai readout instrumen — seperti mistar geser digital pada alat survei. Elemen ini yang paling "diingat" dari desain ini, dan lahir langsung dari sifat produk (GIS/pemetaan desa), bukan ditempel sebagai hiasan.

---

## 6. Motion

Sangat minim, fungsional saja:
- Panel expand/collapse: `transition: 180ms cubic-bezier(0.2,0,0,1)` pada `max-height`/`opacity`, tanpa bounce.
- Toggle dark/light: crossfade background 240ms, tanpa animasi ikon berputar.
- Hover chip/tombol: `background` transition 120ms, tidak ada scale-up.
- Hormati `prefers-reduced-motion: reduce` — semua transisi di atas dinonaktifkan (langsung snap).
- Tidak ada animasi loop/ambient di background (tidak ada partikel, tidak ada gradient bergerak) — ini alat kerja, bukan halaman promosi.

---

## 7. Aksesibilitas & Kualitas

- Kontras teks-atas-kaca dicek di kedua tema (target minimum WCAG AA 4.5:1 untuk teks body di atas `--surface` yang sudah di-blur — uji dengan warna peta paling terang/gelap yang mungkin ada di baliknya).
- Semua elemen interaktif punya `focus-visible` outline 2px `--border-strong`, offset 2px — terlihat jelas tanpa warna baru.
- Panel bisa di-collapse penuh di mobile (≤640px): top bar tetap, panel kiri/kanan jadi bottom sheet yang bisa di-swipe.
- `backdrop-filter` perlu fallback solid (`background: var(--bg)` opacity lebih tinggi) untuk browser yang tak mendukung blur.

---

## 8. Implementasi Cepat (CSS Variables)

```css
:root[data-theme="dark"] {
  --bg: #0A0A0B;
  --surface: rgba(255,255,255,0.06);
  --surface-strong: rgba(255,255,255,0.10);
  --border: rgba(255,255,255,0.12);
  --border-strong: rgba(255,255,255,0.22);
  --text-primary: #F2F2F0;
  --text-secondary: rgba(242,242,240,0.58);
  --text-tertiary: rgba(242,242,240,0.34);
  --accent: #F2F2F0;
}

:root[data-theme="light"] {
  --bg: #EFEFEC;
  --surface: rgba(10,10,11,0.045);
  --surface-strong: rgba(10,10,11,0.08);
  --border: rgba(10,10,11,0.10);
  --border-strong: rgba(10,10,11,0.28);
  --text-primary: #111110;
  --text-secondary: rgba(17,17,16,0.58);
  --text-tertiary: rgba(17,17,16,0.34);
  --accent: #111110;
}

.panel {
  background: var(--surface);
  backdrop-filter: blur(16px) saturate(140%);
  -webkit-backdrop-filter: blur(16px) saturate(140%);
  border: 1px solid var(--border);
  border-radius: 14px;
  color: var(--text-primary);
}
```

---

## 9. Ringkasan Keputusan (kenapa bukan default AI)

- Tidak pakai hijau emerald / accent warna tunggal mencolok — accent = inversi mono (putih tulang ↔ hitam arang), bukan warna baru.
- Tidak pakai radius pill di semua tempat — 14px panel / 8px tombol, terasa presisi bukan playful.
- Font mono dipakai secara bermakna (data readout), bukan sekadar gaya "developer aesthetic".
- Signature bukan hero besar dengan gradient — karena ini bukan landing page, signature-nya fungsional: status bar koordinat live, lahir dari sifat produk GIS itu sendiri.
